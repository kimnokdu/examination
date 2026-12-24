import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createProgressStore } from '../progressStore';
import { startClaudeSync, type DocRefLike, type SnapLike } from '../claudeSync';
import { emptyProgress, type Progress } from '../../lib/progress';

/** 문서 하나를 여러 기기가 함께 쓰는 서버 */
function server() {
  let doc: Progress | undefined;
  let writes = 0;
  const snap = (pending = false): SnapLike => {
    const d = doc;
    return { exists: d !== undefined, data: () => d, metadata: { fromCache: false, hasPendingWrites: pending } };
  };
  const devices = new Set<{ awake: boolean; next?: (s: SnapLike) => void }>();
  return {
    get records() { return Object.keys(doc?.records ?? {}).sort(); },
    get doc() { return doc; },
    get writes() { return writes; },
    device() {
      const me: { awake: boolean; next?: (s: SnapLike) => void; error?: (e: unknown) => void } = { awake: true };
      const set = vi.fn(async (d: unknown) => {
        writes++;
        doc = d as Progress;
        me.next?.(snap(true)); // 쓴 것은 저장되기 전에 먼저 되돌아온다
        await Promise.resolve();
        devices.forEach((d2) => { if (d2.awake) d2.next?.(snap()); });
      });
      const ref: DocRefLike = {
        get: vi.fn(async () => snap()),
        set,
        onSnapshot(next, error) {
          Object.assign(me, { next, error });
          devices.add(me);
          queueMicrotask(() => next(snap()));
          return () => devices.delete(me);
        },
      };
      return {
        ref, set,
        claude: { use: async (name: string) => (name === 'db' ? { doc: () => ref } : { id: async () => 'u' }) },
        /** 서버의 문서를 이 기기에 알린다 */
        tell() { me.next?.(snap()); },
        /** 화면이 잠겨 새 소식을 못 받는다 */
        sleep() { me.awake = false; },
        /** 구독이 영영 끊긴다 */
        disconnect() { devices.delete(me); me.error?.({ code: 'unavailable' }); },
      };
    },
  };
}
const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } as unknown as Storage;
};
const later = (ms: number) => vi.advanceTimersByTimeAsync(ms);

describe('여러 기기의 동기화', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  let clock = 1000;
  const open = (srv: ReturnType<typeof server>, now = () => ++clock) => {
    const device = srv.device();
    const store = createProgressStore({ storage: memory(), now });
    const close = startClaudeSync(store, { claude: device.claude, debounceMs: 2000, retryMs: 30000 });
    return { ...device, store, close, status: () => store.getState().syncStatus, answer: (id: string, ok = true) => store.getState().answer(id, ok) };
  };

  it('잠들었다 깬 기기가 그사이 다른 기기에서 푼 기록을 지우지 않는다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    phone.answer('morning');
    await later(2000);
    phone.sleep();

    const pc = open(srv);
    await later(10);
    pc.answer('evening');
    await later(2000);
    pc.close();
    expect(srv.records).toEqual(['evening', 'morning']);

    phone.answer('next-day'); // 깨어났지만 저녁 기록은 아직 못 받았다
    await later(2000);
    expect(srv.records).toEqual(['evening', 'morning', 'next-day']);
    expect(Object.keys(phone.store.getState().progress.records).sort()).toEqual(['evening', 'morning', 'next-day']);
    expect(phone.status()).toBe('synced');
  });

  it('구독이 끊긴 기기는 더 쓰지 않고, 기기에만 저장한다고 알린다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    phone.answer('a');
    await later(2000);
    phone.disconnect();
    expect(phone.status()).toBe('local');
    phone.answer('b');
    await later(60000);
    expect(srv.records).toEqual(['a']);
    expect(phone.status()).toBe('local');
    expect(Object.keys(phone.store.getState().progress.records)).toEqual(['a', 'b']);
  });

  it('읽는 사이에 구독이 끊기면 쓰지 않는다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    let answerRead: (s: SnapLike) => void = () => {};
    phone.ref.get = () => new Promise((done) => { answerRead = done; });
    phone.answer('a');
    await later(2000);
    phone.disconnect();
    answerRead({ exists: false, data: () => undefined, metadata: { fromCache: false } });
    await later(60000);
    expect(phone.set).not.toHaveBeenCalled();
    expect(phone.status()).toBe('local');
  });

  it('서버에 닿기 전까지는 동기화됨이라고 하지 않는다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    expect(phone.status()).toBe('synced');
    phone.answer('a');
    expect(phone.status()).toBe('syncing');
    await later(1999);
    expect(srv.records).toEqual([]);
    expect(phone.status()).toBe('syncing');
    let saved: () => void = () => {};
    const { set } = phone.ref;
    phone.ref.set = async (d) => { await new Promise<void>((done) => { saved = done; }); return set(d); };
    await later(1);
    expect(phone.status()).toBe('syncing');
    saved();
    await later(0);
    expect(srv.records).toEqual(['a']);
    expect(phone.status()).toBe('synced');
  });

  it('화면을 떠날 때는 기다리지 않고 바로 보낸다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    phone.answer('a');
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    await later(0);
    expect(srv.records).toEqual(['a']);
    phone.close();
    phone.answer('b');
    document.dispatchEvent(new Event('visibilitychange'));
    await later(0);
    expect(srv.records).toEqual(['a']);
  });

  it('저장에 실패하면 잠시 쉬었다가 다시 보낸다. 그사이 온 소식 때문에 되풀이하지 않는다', async () => {
    const srv = server();
    const phone = open(srv);
    const pc = open(srv);
    await later(10);
    phone.set.mockRejectedValue(new Error('unavailable'));
    phone.answer('a');
    await later(2000);
    expect(phone.set).toHaveBeenCalledTimes(1);
    expect(phone.status()).toBe('local');
    for (const id of ['x', 'y', 'z']) { pc.answer(id); await later(2000); } // 휴대폰에 새 소식이 세 번 온다
    expect(phone.set).toHaveBeenCalledTimes(1);
    phone.set.mockReset().mockImplementation(async (d) => { await pc.ref.set(d); });
    await later(30000);
    expect(srv.records).toEqual(['a', 'x', 'y', 'z']);
    expect(phone.status()).toBe('synced');
  });

  it('실패를 알리기 전에 되돌림 소식이 먼저 와도 쉬지 않고 되풀이하지 않는다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    phone.set.mockImplementation(async () => {
      phone.tell(); // 쓰기를 되돌린 서버의 문서
      await Promise.resolve();
      throw new Error('permission-denied');
    });
    phone.answer('a');
    await later(20000);
    expect(phone.set).toHaveBeenCalledTimes(1);
    expect(phone.status()).toBe('local');
    await later(30000);
    expect(phone.set).toHaveBeenCalledTimes(2);
  });

  it('내가 쓰는 사이에 다른 기기가 덮어쓴 문서를 먼저 들어도, 빠진 내 기록을 다시 보낸다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    const pc = srv.device();
    const write = phone.set.getMockImplementation()!;
    phone.set.mockImplementationOnce(async (doc) => {
      await write(doc);
      const older = structuredClone(doc as Progress);
      older.records.q.lastAt -= 1; // 같은 문항을 조금 먼저 푼 PC 가, 이 기록을 모른 채 통째로 덮어쓴다
      await pc.set(older);
    });
    phone.answer('q', false);
    const mine = phone.store.getState().progress.records.q;
    await later(2000);
    expect(srv.doc!.records.q).toEqual(mine);
    expect(phone.status()).toBe('synced');
  });

  it('저장 전에 다시 읽는 사이에 들은 문서가 읽어 온 것보다 새로우면, 빠진 내 기록을 다시 보낸다', async () => {
    const srv = server();
    const phone = open(srv);
    await later(10);
    const pc = srv.device();
    vi.mocked(phone.ref.get).mockImplementationOnce(async () => {
      const older = structuredClone(phone.store.getState().progress); // 읽어 온 문서에는 아직 내 기록이 있다
      await pc.set(emptyProgress()); // 답이 오기 전에, 그 기록을 모르는 PC 가 덮어쓰고 그 소식이 먼저 온다
      return { exists: true, data: () => older, metadata: { fromCache: false, hasPendingWrites: false } };
    });
    phone.answer('q', false);
    const mine = phone.store.getState().progress.records.q;
    await later(2000);
    expect(srv.doc!.records.q).toEqual(mine);
    expect(phone.status()).toBe('synced');
  });

  it('시각이 같은 기록이 두 기기에서 갈려도 번갈아 덮어쓰지 않는다', async () => {
    const srv = server();
    const now = () => 5000;
    const phone = open(srv, now);
    const pc = open(srv, now);
    phone.answer('q', true);
    pc.answer('q', false);
    await later(120000);
    expect(srv.writes).toBeLessThanOrEqual(2);
    expect(phone.store.getState().progress.records).toEqual(srv.doc!.records);
    expect(pc.store.getState().progress.records).toEqual(srv.doc!.records);
  });

  it('시계가 하루 앞섰다가 바로잡혀도 새로 푼 결과가 남는다', async () => {
    const srv = server();
    const day = 86_400_000;
    let t = 10 * day;
    const phone = open(srv, () => t);
    await later(10);
    phone.answer('q', false);
    await later(2000);
    t = 9 * day; // 시계를 바로잡았다
    phone.answer('q', true);
    phone.answer('q', true);
    await later(2000);
    expect(phone.store.getState().progress.records.q).toMatchObject({ attempts: 3, correct: 2, lastResult: 'correct' });
    expect(srv.doc!.records.q).toEqual(phone.store.getState().progress.records.q);
    expect(phone.status()).toBe('synced');
  });

  it('사용자를 알 수 없으면 쓰지 않는다', async () => {
    const srv = server();
    const { ref } = srv.device();
    const store = createProgressStore({ storage: memory(), now: () => 1 });
    store.getState().answer('a', true);
    startClaudeSync(store, { claude: { use: async (name) => (name === 'db' ? { doc: () => ref } : { id: async () => null }) } });
    await later(60000);
    expect(store.getState().syncStatus).toBe('local');
    expect(srv.writes).toBe(0);
  });
});

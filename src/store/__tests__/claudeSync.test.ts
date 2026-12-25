import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createProgressStore } from '../progressStore';
import { startClaudeSync, type SnapLike, type DocRefLike } from '../claudeSync';
import { emptyProgress } from '../../lib/progress';

/** 서버에 있는 문서는 emit 이 알려 준 것이거나 마지막에 쓴 것이다. */
function fakeDb() {
  const listeners: ((s: SnapLike) => void)[] = [];
  const writes: any[] = [];
  let stored: unknown;
  const ref: DocRefLike = {
    async get() { const d = stored; return { exists: d !== undefined, data: () => d, metadata: { fromCache: false } }; },
    async set(d) { writes.push(d); stored = d; },
    onSnapshot(next) { listeners.push(next); return () => {}; },
  };
  // 기본서의 읽은 표시는 다른 문서다. 여기서는 늘 비어 있다
  const none = { exists: false, data: () => undefined, metadata: { fromCache: false } };
  const book: DocRefLike = { get: async () => none, set: async () => {}, onSnapshot(next) { next(none); return () => {}; } };
  const doc = vi.fn((path: string) => (path.endsWith('/book') ? book : ref));
  return {
    db: { doc }, doc, ref, writes,
    emit(data: unknown | undefined, fromCache = false) {
      if (!fromCache) stored = data;
      listeners.forEach((l) => l({ exists: data !== undefined, data: () => data, metadata: { fromCache } }));
    },
    emitSnap(snap: SnapLike) { listeners.forEach((l) => l(snap)); },
  };
}
const claudeWith = (db: unknown, user: unknown = { id: async () => 'u1' }) => ({
  use: async (name: string) => (name === 'db' ? db : name === 'user' ? user : null),
});
const flush = () => vi.advanceTimersByTimeAsync(0);

describe('startClaudeSync', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('claude가 없으면 아무것도 하지 않는다', () => {
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: undefined });
    expect(s.getState().syncStatus).toBe('local');
  });

  it('db를 쓸 수 없으면 local', async () => {
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: { use: async () => null } });
    await flush();
    expect(s.getState().syncStatus).toBe('local');
  });

  it('본인 문서를 구독하고 원격의 최신 기록을 병합', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    expect(f.doc).toHaveBeenCalledWith('data/users/u1/progress');
    f.emit({ ...emptyProgress(50), records: { q: { attempts: 2, correct: 1, lastResult: 'correct', lastAt: 50 } } });
    expect(s.getState().progress.records.q.attempts).toBe(2);
    expect(s.getState().syncStatus).toBe('synced');
  });

  it('원격 문서가 없고 로컬 기록이 있으면 한 번 올린다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    s.getState().answer('q', false);
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit(undefined);
    await flush();
    expect(f.writes).toHaveLength(1);
    expect(f.writes[0].records.q.attempts).toBe(1);
  });

  it('양쪽 다 비어 있으면 쓰지 않는다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit(undefined);
    await flush();
    expect(f.writes).toHaveLength(0);
  });

  it('동기화 후 로컬 변경은 디바운스 뒤 병합본을 쓴다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 100 });
    startClaudeSync(s, { claude: claudeWith(f.db), debounceMs: 2000 });
    await flush();
    f.emit({ ...emptyProgress(1), records: { r: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 1 } } });
    await flush();
    s.getState().answer('q', true);
    await vi.advanceTimersByTimeAsync(1999);
    expect(f.writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(f.writes).toHaveLength(1);
    expect(Object.keys(f.writes[0].records).sort()).toEqual(['q', 'r']);
  });

  it('쓰는 동안 들어온 변경은 끝난 뒤 한 번 더 쓴다', async () => {
    const f = fakeDb();
    const waiting: (() => void)[] = [];
    f.ref.set = (d) => { f.writes.push(d); return new Promise<void>((done) => waiting.push(done)); };
    const s = createProgressStore({ storage: localStorage, now: () => 100 });
    s.getState().answer('q', true);
    startClaudeSync(s, { claude: claudeWith(f.db), debounceMs: 2000 });
    await flush();
    f.emit(undefined);
    await flush();
    s.getState().answer('r', true);
    await vi.advanceTimersByTimeAsync(2000);
    expect(f.writes).toHaveLength(1);
    waiting[0]();
    await flush();
    expect(f.writes.map((w) => Object.keys(w.records).sort())).toEqual([['q'], ['q', 'r']]);
    waiting[1]();
    await flush();
    expect(s.getState().syncStatus).toBe('synced');
  });

  it('멈춘 뒤에는 쓰지도, 상태를 바꾸지도 않는다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 100 });
    const stop = startClaudeSync(s, { claude: claudeWith(f.db), debounceMs: 2000 });
    await flush();
    f.emit(undefined);
    s.getState().answer('q', true);
    stop();
    s.getState().setSyncStatus('local');
    await vi.advanceTimersByTimeAsync(20000);
    expect(f.writes).toHaveLength(0);
    expect(s.getState().syncStatus).toBe('local');
  });

  it('캐시 스냅샷은 무시한다', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    f.emit({ ...emptyProgress(), records: { q: { attempts: 9, correct: 9, lastResult: 'correct', lastAt: 9 } } }, true);
    expect(s.getState().progress.records.q).toBeUndefined();
    expect(s.getState().syncStatus).toBe('syncing');
  });

  it('응답이 없으면 시간 초과 후 local', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage });
    startClaudeSync(s, { claude: claudeWith(f.db), timeoutMs: 10000 });
    await vi.advanceTimersByTimeAsync(10000);
    expect(s.getState().syncStatus).toBe('local');
  });

  it('스냅샷 처리 중 예외가 나면 local로 두고 로컬 기록은 그대로', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    s.getState().answer('q', true);
    const before = s.getState().progress;
    startClaudeSync(s, { claude: claudeWith(f.db) });
    await flush();
    expect(() =>
      f.emitSnap({ exists: true, data: () => { throw new Error('boom'); }, metadata: { fromCache: false } }),
    ).not.toThrow();
    expect(s.getState().syncStatus).toBe('local');
    expect(s.getState().progress).toBe(before);
  });

  it('원격 문서가 손상되어 읽을 수 없으면 덮어쓰지 않고 local', async () => {
    const f = fakeDb();
    const s = createProgressStore({ storage: localStorage, now: () => 10 });
    s.getState().answer('q', true);
    startClaudeSync(s, { claude: claudeWith(f.db), debounceMs: 2000 });
    await flush();
    f.emit({ ...emptyProgress(1), records: { bad: { attempts: 'x', lastAt: 1 } } });
    expect(s.getState().syncStatus).toBe('local');
    const before = s.getState().progress;
    s.getState().answer('z', true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(f.writes).toHaveLength(0);
    expect(Object.keys(s.getState().progress.records).sort()).toEqual(['q', 'z']);
    expect(before.records.q).toBeDefined();
  });
});

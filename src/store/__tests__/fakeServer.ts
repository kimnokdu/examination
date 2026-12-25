import { vi } from 'vitest';
import type { BookMarks } from '../../lib/bookMarks';
import type { Progress } from '../../lib/progress';
import type { DocRefLike, SnapLike } from '../claudeSync';

/** 여러 기기가 함께 쓰는 문서 하나. delay 는 쓰는 데 걸리는 시간(ms) */
function shared<T>(delay: number) {
  let doc: T | undefined;
  let writes = 0;
  const snap = (pending = false): SnapLike => {
    const d = doc;
    return { exists: d !== undefined, data: () => d, metadata: { fromCache: false, hasPendingWrites: pending } };
  };
  const devices = new Set<{ awake: boolean; next?: (s: SnapLike) => void }>();
  return {
    get doc() { return doc; },
    get writes() { return writes; },
    device() {
      const me: { awake: boolean; next?: (s: SnapLike) => void; error?: (e: unknown) => void } = { awake: true };
      const set = vi.fn(async (d: unknown) => {
        writes++;
        doc = d as T;
        me.next?.(snap(true)); // 쓴 것은 저장되기 전에 먼저 되돌아온다
        await (delay ? new Promise((done) => setTimeout(done, delay)) : Promise.resolve());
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

/** 본인 문서 둘(학습 기록, 기본서의 읽은 표시)이 있는 서버 */
export function server(delay = 0) {
  const progress = shared<Progress>(delay);
  const book = shared<BookMarks>(delay);
  return {
    get records() { return Object.keys(progress.doc?.records ?? {}).sort(); },
    get doc() { return progress.doc; },
    get writes() { return progress.writes; },
    book,
    device() {
      const me = progress.device();
      const bookDevice = book.device();
      const docs: Record<string, DocRefLike> = { 'data/users/u/progress': me.ref, 'data/users/u/book': bookDevice.ref };
      return { ...me, bookDevice, claude: { use: async (name: string) => (name === 'db' ? { doc: (path: string) => docs[path] } : { id: async () => 'u' }) } };
    },
  };
}

/** 기기마다 따로 있는 저장소 */
export const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } as unknown as Storage;
};

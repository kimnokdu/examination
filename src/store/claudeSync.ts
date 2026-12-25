import { emptyBook, isBookEmpty, mergeBook, parseBook, sameBook, sameKnownBook, type BookMarks } from '../lib/bookMarks';
import { mergeProgress, sameKnown, sameProgress } from '../lib/merge';
import { emptyProgress, isProgressEmpty, parseProgress, type Progress } from '../lib/progress';
import type { ProgressStoreApi, SyncStatus } from './progressStore';

export interface SnapLike { exists: boolean; data(): unknown; metadata?: { fromCache?: boolean; hasPendingWrites?: boolean } }
export interface DocRefLike {
  get(): Promise<SnapLike>;
  set(data: unknown): Promise<unknown>;
  onSnapshot(next: (s: SnapLike) => void, error?: (e: unknown) => void): () => void;
}
export interface DbLike { doc(path: string): DocRefLike }
export interface UserLike { id(): Promise<string | null> }
export interface ClaudeLike { use(name: string): Promise<unknown> }

/** 서버의 문서 하나에 맞추는 기록 */
export interface Synced<T> {
  mine(): T;
  replace(v: T): void;
  /** 이 기기의 기록이 바뀔 때마다 부른다 */
  onChange(fn: () => void): () => void;
  empty(): T;
  isEmpty(v: T): boolean;
  parse(raw: unknown): T | null;
  /** 시각이 같으면 앞의 것을 따른다 */
  merge(a: T, b: T): T;
  same(a: T, b: T): boolean;
  /** 서버에 쓸 만큼 같은지. 이 판이 모르는 필드는 보지 않는다 */
  sameKnown(a: T, b: T): boolean;
}
interface Times { debounceMs?: number; timeoutMs?: number; retryMs?: number }

const progressOf = (store: ProgressStoreApi): Synced<Progress> => ({
  mine: () => store.getState().progress,
  replace: (p) => store.getState().replaceProgress(p),
  onChange: (fn) => store.subscribe((s, prev) => { if (s.progress !== prev.progress) fn(); }),
  empty: emptyProgress, isEmpty: isProgressEmpty, parse: parseProgress, merge: mergeProgress, same: sameProgress, sameKnown,
});
const bookOf = (store: ProgressStoreApi): Synced<BookMarks> => ({
  mine: () => store.getState().book,
  replace: (b) => store.getState().replaceBook(b),
  onChange: (fn) => store.subscribe((s, prev) => { if (s.book !== prev.book) fn(); }),
  empty: emptyBook, isEmpty: isBookEmpty, parse: parseBook, merge: mergeBook, same: sameBook, sameKnown: sameKnownBook,
});

/**
 * 이 기기의 기록을 Claude 저장소에 있는 본인 문서와 맞춘다. 학습 기록과 기본서의 읽은 표시는 문서가 다르다.
 * 문서마다 따로 맞추므로 하나가 막혀도 다른 하나는 저장된다. 알리는 상태는 둘 가운데 나쁜 쪽이다.
 */
export function startClaudeSync(store: ProgressStoreApi, { claude, ...times }: { claude: ClaudeLike | undefined } & Times): () => void {
  if (!claude || typeof claude.use !== 'function') return () => {};
  let stopped = false;
  const status: Record<'progress' | 'book', SyncStatus> = { progress: 'syncing', book: 'syncing' };
  const tell = (which: keyof typeof status) => (s: SyncStatus) => {
    if (stopped) return;
    status[which] = s;
    const both = Object.values(status);
    store.getState().setSyncStatus(both.includes('local') ? 'local' : both.includes('syncing') ? 'syncing' : 'synced');
  };
  const open = (async () => {
    const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [DbLike | null, UserLike | null];
    const uid = db && user && !stopped ? await user.id() : null;
    return db && uid ? (name: string) => db.doc(`data/users/${uid}/${name}`) : null;
  })();
  const doc = (name: string) => open.then((at) => at?.(name) ?? null);
  const offs = [syncDoc(doc('progress'), progressOf(store), tell('progress'), times), syncDoc(doc('book'), bookOf(store), tell('book'), times)];
  return () => { stopped = true; offs.forEach((off) => off()); };
}

/**
 * 저장(set)은 문서를 통째로 바꾸므로, 쓰기 직전에 다시 읽어 그사이 다른 기기가 저장한 것까지 합쳐서 쓴다.
 * 읽을 수 없는 문서는 덮어쓰지 않고, 구독이 끊기면 다음에 앱을 열 때까지 쓰지 않는다.
 */
export function syncDoc<T>(
  where: Promise<DocRefLike | null>, data: Synced<T>, setStatus: (s: SyncStatus) => void,
  { debounceMs = 2000, timeoutMs = 10000, retryMs = 30000 }: Times = {},
): () => void {
  const plain = (v: T) => JSON.parse(JSON.stringify(v)) as T;
  /** 서버가 확인해 준 기록. 이 기기에 남아 있던 사본이거나 읽을 수 없는 문서면 null */
  const confirmed = (snap: SnapLike): T | null => {
    if (snap.metadata?.fromCache) return null;
    return snap.exists ? data.parse(snap.data()) : data.empty();
  };
  let stopped = false;
  let remote: T | null = null; // 서버에 있다고 확인한 기록. null 이면 쓰지 않는다
  let writing = false;
  let again = false; // 쓰는 동안 또 쓸 일이 생겼다
  let resting = false; // 저장에 실패해서 retryMs 동안 쉰다
  let absorbing = false; // 서버에서 온 것을 받아 적는 중. 이 기기에서 바꾼 것이 아니다
  let timer: ReturnType<typeof setTimeout> | undefined;
  let unsubSnap: (() => void) | undefined;
  let unsubStore: (() => void) | undefined;

  /** 이 기기의 기록을 서버 기록에 합친다. 시각이 같으면 서버 것을 따라야 두 기기가 번갈아 덮어쓰지 않는다. */
  const mergedWith = (server: T) => data.merge(server, data.mine());
  /** 이 기기에만 있고 서버에는 없는 기록이 있는가 */
  const unsent = () => {
    if (!remote) return false;
    const merged = mergedWith(remote);
    return !data.sameKnown(merged, remote) && !data.isEmpty(merged);
  };
  const absorb = (server: T): T => {
    const merged = mergedWith(server);
    if (!data.same(merged, data.mine())) {
      absorbing = true;
      data.replace(merged);
      absorbing = false;
    }
    return merged;
  };

  setStatus('syncing');
  const giveUp = setTimeout(() => { if (remote === null) setStatus('local'); }, timeoutMs);

  async function flush(ref: DocRefLike): Promise<void> {
    clearTimeout(timer);
    resting = false;
    if (stopped || !remote) return;
    if (writing) { again = true; return; }
    if (!unsent()) { setStatus('synced'); return; }
    writing = true;
    setStatus('syncing');
    try {
      const before = remote;
      const server = confirmed(await ref.get());
      if (stopped || !remote) return;
      if (!server) throw new Error('확인된 서버 기록을 읽지 못했다');
      const merged = absorb(server);
      if (!data.sameKnown(merged, server)) await ref.set(plain(merged));
      if (!remote) return; // 그사이 구독이 끊겼다
      if (remote === before) remote = merged; // 읽거나 쓰는 동안 들은 문서가 있으면 그것이 더 새롭다
      if (unsent()) again = true;
      else setStatus('synced');
    } catch {
      setStatus('local');
      again = false; // 바로 다시 쓰면 실패가 끝없이 되풀이될 수 있다. 쉬었다가 한 번에 보낸다
      clearTimeout(timer);
      if (!stopped) { resting = true; timer = setTimeout(() => void flush(ref), retryMs); }
    } finally {
      writing = false;
      if (again) { again = false; void flush(ref); }
    }
  }

  let onHide: (() => void) | undefined;

  void (async () => {
    try {
      const ref = await where;
      if (stopped) return;
      if (!ref) { clearTimeout(giveUp); setStatus('local'); return; }
      unsubSnap = ref.onSnapshot(
        (snap) => {
          try {
            if (snap.metadata?.fromCache) return;
            const server = confirmed(snap);
            clearTimeout(giveUp);
            if (!server) { remote = null; setStatus('local'); return; }
            // 방금 쓴 것이 먼저 되돌아온 것이다. 저장됐는지는 set 이 알려 준다
            if (snap.metadata?.hasPendingWrites) { absorb(server); return; }
            remote = server;
            absorb(server);
            if (!unsent()) setStatus('synced');
            else if (!resting) void flush(ref);
          } catch {
            clearTimeout(giveUp);
            setStatus('local');
          }
        },
        () => { remote = null; clearTimeout(timer); clearTimeout(giveUp); setStatus('local'); },
      );
      unsubStore = data.onChange(() => {
        if (absorbing || !unsent()) return;
        setStatus('syncing');
        clearTimeout(timer);
        timer = setTimeout(() => void flush(ref), debounceMs);
      });
      // 앱을 닫거나 다른 앱으로 넘어갈 때는 기다리지 않고 보낸다
      onHide = () => { if (document.visibilityState === 'hidden' && unsent()) void flush(ref); };
      document.addEventListener('visibilitychange', onHide);
    } catch {
      clearTimeout(giveUp);
      setStatus('local');
    }
  })();

  return () => {
    stopped = true;
    clearTimeout(giveUp);
    clearTimeout(timer);
    unsubSnap?.();
    unsubStore?.();
    if (onHide) document.removeEventListener('visibilitychange', onHide);
  };
}

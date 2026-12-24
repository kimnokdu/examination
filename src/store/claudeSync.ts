import { mergeProgress, sameProgress } from '../lib/merge';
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

const plain = (p: Progress) => JSON.parse(JSON.stringify(p)) as Progress;

/** 서버가 확인해 준 기록. 이 기기에 남아 있던 사본이거나 읽을 수 없는 문서면 null */
function confirmed(snap: SnapLike): Progress | null {
  if (snap.metadata?.fromCache) return null;
  return snap.exists ? parseProgress(snap.data()) : emptyProgress();
}

/**
 * 이 기기의 기록을 Claude 저장소에 있는 본인 문서와 맞춘다.
 * 저장(set)은 문서를 통째로 바꾸므로, 쓰기 직전에 다시 읽어 그사이 다른 기기가 저장한 것까지 합쳐서 쓴다.
 * 읽을 수 없는 문서는 덮어쓰지 않고, 구독이 끊기면 다음에 앱을 열 때까지 쓰지 않는다.
 */
export function startClaudeSync(
  store: ProgressStoreApi,
  { claude, debounceMs = 2000, timeoutMs = 10000, retryMs = 30000 }: {
    claude: ClaudeLike | undefined; debounceMs?: number; timeoutMs?: number; retryMs?: number;
  },
): () => void {
  if (!claude || typeof claude.use !== 'function') return () => {};
  let stopped = false;
  let remote: Progress | null = null; // 서버에 있다고 확인한 기록. null 이면 쓰지 않는다
  let writing = false;
  let again = false; // 쓰는 동안 또 쓸 일이 생겼다
  let resting = false; // 저장에 실패해서 retryMs 동안 쉰다
  let absorbing = false; // 서버에서 온 것을 받아 적는 중. 이 기기에서 바꾼 것이 아니다
  let timer: ReturnType<typeof setTimeout> | undefined;
  let unsubSnap: (() => void) | undefined;
  let unsubStore: (() => void) | undefined;

  const setStatus = (s: SyncStatus) => { if (!stopped) store.getState().setSyncStatus(s); };

  /** 이 기기의 기록을 서버 기록에 합친다. 시각이 같으면 서버 것을 따라야 두 기기가 번갈아 덮어쓰지 않는다. */
  const mergedWith = (server: Progress) => mergeProgress(server, store.getState().progress);
  /** 이 기기에만 있고 서버에는 없는 기록이 있는가 */
  const unsent = () => {
    if (!remote) return false;
    const merged = mergedWith(remote);
    return !sameProgress(merged, remote) && !isProgressEmpty(merged);
  };
  const absorb = (server: Progress): Progress => {
    const merged = mergedWith(server);
    if (!sameProgress(merged, store.getState().progress)) {
      absorbing = true;
      store.getState().replaceProgress(merged);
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
      if (!sameProgress(merged, server)) await ref.set(plain(merged));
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
      const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [DbLike | null, UserLike | null];
      if (stopped) return;
      const uid = db && user ? await user.id() : null;
      if (stopped) return;
      if (!db || !uid) { clearTimeout(giveUp); setStatus('local'); return; }
      const ref = db.doc(`data/users/${uid}/progress`);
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
      unsubStore = store.subscribe((s, prev) => {
        if (absorbing || s.progress === prev.progress || !unsent()) return;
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

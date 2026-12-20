import { mergeProgress, sameProgress } from '../lib/merge';
import { emptyProgress, isProgressEmpty, parseProgress, type Progress } from '../lib/progress';
import type { ProgressStoreApi, SyncStatus } from './progressStore';

export interface SnapLike { exists: boolean; data(): unknown; metadata?: { fromCache?: boolean } }
export interface DocRefLike {
  set(data: unknown): Promise<unknown>;
  onSnapshot(next: (s: SnapLike) => void, error?: (e: unknown) => void): () => void;
}
export interface DbLike { doc(path: string): DocRefLike }
export interface UserLike { id(): Promise<string> }
export interface ClaudeLike { use(name: string): Promise<unknown> }

export function startClaudeSync(
  store: ProgressStoreApi,
  { claude, debounceMs = 2000, timeoutMs = 10000 }: { claude: ClaudeLike | undefined; debounceMs?: number; timeoutMs?: number },
): () => void {
  if (!claude || typeof claude.use !== 'function') return () => {};
  let stopped = false;
  let remote: Progress | null = null;
  let writing = false;
  let pending = false;
  let debounce: ReturnType<typeof setTimeout> | undefined;
  let unsubSnap: (() => void) | undefined;
  let unsubStore: (() => void) | undefined;

  const setStatus = (s: SyncStatus) => { if (!stopped) store.getState().setSyncStatus(s); };
  const plain = (p: Progress) => JSON.parse(JSON.stringify(p)) as Progress;

  setStatus('syncing');
  const giveUp = setTimeout(() => { if (remote === null) setStatus('local'); }, timeoutMs);

  async function flush(ref: DocRefLike): Promise<void> {
    if (stopped || remote === null) return;
    if (writing) { pending = true; return; }
    writing = true;
    try {
      const merged = mergeProgress(store.getState().progress, remote);
      if (sameProgress(merged, remote) || isProgressEmpty(merged)) return;
      setStatus('syncing');
      await ref.set(plain(merged));
      remote = merged;
      setStatus('synced');
    } catch {
      setStatus('local');
    } finally {
      writing = false;
      if (pending) { pending = false; void flush(ref); }
    }
  }

  void (async () => {
    try {
      const [db, user] = (await Promise.all([claude.use('db'), claude.use('user')])) as [DbLike | null, UserLike | null];
      if (stopped) return;
      if (!db || !user) { clearTimeout(giveUp); setStatus('local'); return; }
      const uid = await user.id();
      const ref = db.doc(`data/users/${uid}/progress`);
      unsubSnap = ref.onSnapshot(
        (snap) => {
          try {
            if (snap.metadata?.fromCache) return;
            let incoming: Progress;
            if (snap.exists) {
              const parsed = parseProgress(snap.data());
              if (!parsed) { clearTimeout(giveUp); setStatus('local'); return; }
              incoming = parsed;
            } else {
              incoming = emptyProgress();
            }
            const local = store.getState().progress;
            const merged = mergeProgress(local, incoming);
            remote = incoming;
            clearTimeout(giveUp);
            if (!sameProgress(merged, local)) store.getState().replaceProgress(merged);
            setStatus('synced');
            void flush(ref);
          } catch {
            clearTimeout(giveUp);
            setStatus('local');
          }
        },
        () => setStatus('local'),
      );
      unsubStore = store.subscribe((s, prev) => {
        if (s.progress === prev.progress) return;
        clearTimeout(debounce);
        debounce = setTimeout(() => void flush(ref), debounceMs);
      });
    } catch {
      clearTimeout(giveUp);
      setStatus('local');
    }
  })();

  return () => {
    stopped = true;
    clearTimeout(giveUp);
    clearTimeout(debounce);
    unsubSnap?.();
    unsubStore?.();
  };
}

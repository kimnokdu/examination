import { mergeProgress, sameProgress } from '../lib/merge';
import { loadLocal, STORAGE_KEY } from './localBackend';
import type { ProgressStoreApi } from './progressStore';

/**
 * 같은 기기에서 창을 여러 개 열면(설치한 앱과 Chrome 탭) 저장소 하나를 함께 쓴다.
 * 다른 창이 저장했을 때와 이 창이 다시 보일 때 저장된 기록을 합쳐서, 나중에 저장한 창이 앞선 기록을 덮어쓰지 않게 한다.
 */
export function followOtherWindows(store: ProgressStoreApi, storage: Storage | null): () => void {
  if (!storage) return () => {};
  const pull = () => {
    const { progress: saved, status } = loadLocal(storage);
    if (status !== 'ok') return;
    const mine = store.getState().progress;
    const merged = mergeProgress(mine, saved);
    if (!sameProgress(merged, mine)) store.getState().replaceProgress(merged);
  };
  const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) pull(); };
  const onVisible = () => { if (document.visibilityState === 'visible') pull(); };
  window.addEventListener('storage', onStorage);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.removeEventListener('storage', onStorage);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

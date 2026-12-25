import { mergeBook, sameBook } from '../lib/bookMarks';
import { mergeProgress, sameProgress } from '../lib/merge';
import { BOOK_KEY, loadBook, loadLocal, saveBook, saveLocal, STORAGE_KEY } from './localBackend';
import type { ProgressStoreApi } from './progressStore';

/** 저장된 기록을 이 창의 기록에 합친다. 저장본이 깨져 있으면 이 창의 기록을 다시 저장한다. */
export function pullSaved(store: ProgressStoreApi, storage: Storage | null): void {
  const { progress: saved, status } = loadLocal(storage);
  const mine = store.getState().progress;
  if (status === 'corrupt') saveLocal(storage, mine);
  if (status !== 'ok') return;
  const merged = mergeProgress(mine, saved, saved);
  if (!sameProgress(merged, mine)) store.getState().replaceProgress(merged);
}
/** 기본서의 읽은 표시도 같은 방법으로 합친다 */
export function pullBook(store: ProgressStoreApi, storage: Storage | null): void {
  const { book: saved, status } = loadBook(storage);
  const mine = store.getState().book;
  if (status === 'corrupt') saveBook(storage, mine);
  if (status !== 'ok') return;
  const merged = mergeBook(mine, saved, saved);
  if (!sameBook(merged, mine)) store.getState().replaceBook(merged);
}

/** 다른 창이 key 를 저장했을 때와 이 창이 다시 보일 때 pull 을 부른다. 돌려주는 함수를 부르면 그만둔다. */
export function watchOtherWindows(key: string, pull: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === key) pull(); };
  const onVisible = () => { if (document.visibilityState === 'visible') pull(); };
  window.addEventListener('storage', onStorage);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    window.removeEventListener('storage', onStorage);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

/**
 * 같은 기기에서 창을 여러 개 열면(설치한 앱과 Chrome 탭) 저장소 하나를 함께 쓴다.
 * 저장된 기록을 그때그때 합쳐서, 나중에 저장한 창이 앞선 기록을 덮어쓰지 않게 한다.
 */
export function followOtherWindows(store: ProgressStoreApi, storage: Storage | null): () => void {
  if (!storage) return () => {};
  const offs = [watchOtherWindows(STORAGE_KEY, () => pullSaved(store, storage)), watchOtherWindows(BOOK_KEY, () => pullBook(store, storage))];
  return () => offs.forEach((off) => off());
}

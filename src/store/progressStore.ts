import { createStore, useStore } from 'zustand';
import { MOCK_HISTORY_LIMIT, stampAfter, type MockResult, type Progress, type QuestionRecord } from '../lib/progress';
import { applyAnswer } from '../lib/spacedRepetition';
import { canSave, getStorage, loadLocal, saveLocal } from './localBackend';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'unsaved';

export interface ProgressState {
  progress: Progress;
  syncStatus: SyncStatus;
  answer(questionId: string, correct: boolean): void;
  toggleBookmark(questionId: string): void;
  setExamDate(date: string | undefined): void;
  setLastConcept(conceptId: string): void;
  setLastPage(pageId: string): void;
  markRead(pageId: string, on: boolean): void;
  addMockResult(result: MockResult): void;
  replaceProgress(p: Progress): void;
  setSyncStatus(s: SyncStatus): void;
}

export function createProgressStore({ storage, now = Date.now }: { storage: Storage | null; now?: () => number }) {
  const loaded = loadLocal(storage, now());
  let saved = canSave(storage);
  /** 동기화를 쓰지 않을 때의 상태: 마지막 저장이 이 기기에 남았는지 */
  const onDevice = (): SyncStatus => (saved ? 'local' : 'unsaved');
  const store = createStore<ProgressState>()((set, get) => {
    const update = (fn: (p: Progress, t: number) => Progress) => {
      const t = now();
      set({ progress: { ...fn(get().progress, t), updatedAt: t } });
    };
    return {
      progress: loaded.progress,
      syncStatus: onDevice(),
      answer: (id, correct) =>
        update((p, t) => ({ ...p, records: { ...p.records, [id]: applyAnswer(p.records[id], correct, t) } })),
      toggleBookmark: (id) =>
        update((p, t) => {
          const prev = p.records[id];
          const rec: QuestionRecord = prev ? { ...prev } : { attempts: 0, correct: 0, lastResult: 'wrong', lastAt: 0 };
          rec.bookmarked = !prev?.bookmarked;
          rec.bookmarkAt = stampAfter(t, prev?.bookmarkAt);
          return { ...p, records: { ...p.records, [id]: rec } };
        }),
      setExamDate: (date) =>
        update((p, t) => {
          const next: Progress = { ...p, examDateAt: stampAfter(t, p.examDateAt) };
          if (date) next.examDate = date; else delete next.examDate;
          return next;
        }),
      setLastConcept: (conceptId) =>
        update((p, t) => ({ ...p, lastConceptId: conceptId, lastConceptAt: stampAfter(t, p.lastConceptAt) })),
      setLastPage: (pageId) =>
        update((p, t) => ({ ...p, lastPageId: pageId, lastPageAt: stampAfter(t, p.lastPageAt) })),
      markRead: (pageId, on) =>
        update((p, t) => ({ ...p, read: { ...p.read, [pageId]: { on, at: stampAfter(t, p.read?.[pageId]?.at) } } })),
      addMockResult: (r) =>
        update((p) => ({ ...p, mockHistory: [r, ...p.mockHistory.filter((m) => m.id !== r.id)].sort((a, b) => b.at - a.at).slice(0, MOCK_HISTORY_LIMIT) })),
      replaceProgress: (p) => set({ progress: p }),
      setSyncStatus: (s) => set({ syncStatus: s === 'local' ? onDevice() : s }),
    };
  });
  store.subscribe((s, prev) => {
    if (s.progress === prev.progress) return;
    saved = saveLocal(storage, s.progress);
    if (s.syncStatus === 'local' || s.syncStatus === 'unsaved') store.setState({ syncStatus: onDevice() });
  });
  return store;
}

export type ProgressStoreApi = ReturnType<typeof createProgressStore>;

export const progressStore = createProgressStore({ storage: getStorage() });

/** 셀렉터는 상태 조각만 반환할 것(새 객체 반환 금지). */
export function useProgress<T>(selector: (s: ProgressState) => T): T {
  return useStore(progressStore, selector);
}

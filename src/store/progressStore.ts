import { createStore, useStore } from 'zustand';
import { MOCK_HISTORY_LIMIT, type MockResult, type Progress, type QuestionRecord } from '../lib/progress';
import { applyAnswer } from '../lib/spacedRepetition';
import { getStorage, loadLocal, saveLocal } from './localBackend';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'unsaved';

export interface ProgressState {
  progress: Progress;
  syncStatus: SyncStatus;
  answer(questionId: string, correct: boolean): void;
  toggleBookmark(questionId: string): void;
  setExamDate(date: string | undefined): void;
  setLastConcept(conceptId: string): void;
  addMockResult(result: MockResult): void;
  replaceProgress(p: Progress): void;
  setSyncStatus(s: SyncStatus): void;
}

export function createProgressStore({ storage, now = Date.now }: { storage: Storage | null; now?: () => number }) {
  const loaded = loadLocal(storage, now());
  const store = createStore<ProgressState>()((set, get) => {
    const update = (fn: (p: Progress, t: number) => Progress) => {
      const t = now();
      set({ progress: { ...fn(get().progress, t), updatedAt: t } });
    };
    return {
      progress: loaded.progress,
      syncStatus: storage ? 'local' : 'unsaved',
      answer: (id, correct) =>
        update((p, t) => ({ ...p, records: { ...p.records, [id]: applyAnswer(p.records[id], correct, t) } })),
      toggleBookmark: (id) =>
        update((p, t) => {
          const prev = p.records[id];
          const rec: QuestionRecord = prev ? { ...prev } : { attempts: 0, correct: 0, lastResult: 'wrong', lastAt: 0 };
          rec.bookmarked = !prev?.bookmarked;
          rec.bookmarkAt = t;
          return { ...p, records: { ...p.records, [id]: rec } };
        }),
      setExamDate: (date) =>
        update((p, t) => {
          const next: Progress = { ...p, examDateAt: t };
          if (date) next.examDate = date; else delete next.examDate;
          return next;
        }),
      setLastConcept: (conceptId) => update((p, t) => ({ ...p, lastConceptId: conceptId, lastConceptAt: t })),
      addMockResult: (r) =>
        update((p) => ({ ...p, mockHistory: [r, ...p.mockHistory.filter((m) => m.id !== r.id)].sort((a, b) => b.at - a.at).slice(0, MOCK_HISTORY_LIMIT) })),
      replaceProgress: (p) => set({ progress: p }),
      setSyncStatus: (s) => set({ syncStatus: s }),
    };
  });
  store.subscribe((s, prev) => {
    if (s.progress === prev.progress) return;
    const ok = saveLocal(storage, s.progress);
    if (!ok && s.syncStatus === 'local') store.setState({ syncStatus: 'unsaved' });
  });
  return store;
}

export type ProgressStoreApi = ReturnType<typeof createProgressStore>;

export const progressStore = createProgressStore({ storage: getStorage() });

/** 셀렉터는 상태 조각만 반환할 것(새 객체 반환 금지). */
export function useProgress<T>(selector: (s: ProgressState) => T): T {
  return useStore(progressStore, selector);
}

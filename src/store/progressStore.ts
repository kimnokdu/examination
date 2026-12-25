import { createStore, useStore } from 'zustand';
import type { BookMarks } from '../lib/bookMarks';
import { MOCK_HISTORY_LIMIT, stampAfter, type MockResult, type Progress, type QuestionRecord } from '../lib/progress';
import { applyAnswer } from '../lib/spacedRepetition';
import { canSave, getStorage, loadBook, loadLocal, saveBook, saveLocal } from './localBackend';

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'unsaved';

export interface ProgressState {
  progress: Progress;
  /** 기본서의 읽은 표시와 마지막으로 연 절 */
  book: BookMarks;
  syncStatus: SyncStatus;
  answer(questionId: string, correct: boolean): void;
  toggleBookmark(questionId: string): void;
  setExamDate(date: string | undefined): void;
  setLastConcept(conceptId: string): void;
  setLastPage(pageId: string): void;
  markRead(pageId: string, on: boolean): void;
  addMockResult(result: MockResult): void;
  replaceProgress(p: Progress): void;
  replaceBook(b: BookMarks): void;
  setSyncStatus(s: SyncStatus): void;
}

export function createProgressStore({ storage, now = Date.now }: { storage: Storage | null; now?: () => number }) {
  const loaded = loadLocal(storage, now());
  const marks = loadBook(storage, now());
  const able = canSave(storage);
  /** 마지막 저장이 되었는지. 하나라도 실패했으면 저장 안 됨으로 알린다 */
  const saved = { progress: able, book: able };
  /** 동기화를 쓰지 않을 때의 상태: 마지막 저장이 이 기기에 남았는지 */
  const onDevice = (): SyncStatus => (saved.progress && saved.book ? 'local' : 'unsaved');
  const store = createStore<ProgressState>()((set, get) => {
    const update = (fn: (p: Progress, t: number) => Progress) => {
      const t = now();
      set({ progress: { ...fn(get().progress, t), updatedAt: t } });
    };
    return {
      progress: loaded.progress,
      book: marks.book,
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
        set(({ book }) => ({ book: { ...book, lastPageId: pageId, lastPageAt: stampAfter(now(), book.lastPageAt) } })),
      markRead: (pageId, on) =>
        set(({ book }) => ({ book: { ...book, read: { ...book.read, [pageId]: { ...book.read[pageId], on, at: stampAfter(now(), book.read[pageId]?.at) } } } })),
      addMockResult: (r) =>
        update((p) => ({ ...p, mockHistory: [r, ...p.mockHistory.filter((m) => m.id !== r.id)].sort((a, b) => b.at - a.at).slice(0, MOCK_HISTORY_LIMIT) })),
      replaceProgress: (p) => set({ progress: p }),
      replaceBook: (b) => set({ book: b }),
      setSyncStatus: (s) => set({ syncStatus: s === 'local' ? onDevice() : s }),
    };
  });
  store.subscribe((s, prev) => {
    if (s.progress === prev.progress && s.book === prev.book) return;
    // 앞서 저장하지 못한 것이 있으면 함께 다시 해 본다
    if (s.progress !== prev.progress || !saved.progress) saved.progress = saveLocal(storage, s.progress);
    if (s.book !== prev.book || !saved.book) saved.book = saveBook(storage, s.book);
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

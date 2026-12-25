import { emptyBook, parseBook, type BookMarks } from '../lib/bookMarks';
import { emptyProgress, parseProgress, type Progress } from '../lib/progress';

export const STORAGE_KEY = 'jg-progress-v1';
/** 기본서의 읽은 표시. 학습 기록과 따로 둔다(까닭은 lib/bookMarks.ts) */
export const BOOK_KEY = 'jg-book-v1';
export type LoadStatus = 'ok' | 'empty' | 'corrupt' | 'unavailable';

/** 읽을 수 있으면 돌려준다. 가득 차서 더 저장하지 못하더라도 이미 있는 기록은 보여야 한다. */
export function getStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.getItem(STORAGE_KEY);
    return s;
  } catch {
    return null;
  }
}

/** 지금 저장할 수 있는가 */
export function canSave(storage: Storage | null): boolean {
  if (!storage) return false;
  try {
    storage.setItem('__jg_probe', '1');
    storage.removeItem('__jg_probe');
    return true;
  } catch {
    return false;
  }
}

interface Kept<T> { key: string; corrupt: string; empty(): T; parse(raw: unknown): T | null }
const PROGRESS: Kept<Progress> = { key: STORAGE_KEY, corrupt: 'jg-progress-corrupt-', empty: emptyProgress, parse: parseProgress };
const BOOK: Kept<BookMarks> = { key: BOOK_KEY, corrupt: 'jg-book-corrupt-', empty: emptyBook, parse: parseBook };

function load<T>(storage: Storage | null, kept: Kept<T>, now: number): { value: T; status: LoadStatus } {
  if (!storage) return { value: kept.empty(), status: 'unavailable' };
  const raw = storage.getItem(kept.key);
  if (raw === null) return { value: kept.empty(), status: 'empty' };
  let parsed: T | null = null;
  try { parsed = kept.parse(JSON.parse(raw)); } catch { parsed = null; }
  if (parsed) return { value: parsed, status: 'ok' };
  try {
    storage.setItem(kept.corrupt + now, raw);
    storage.removeItem(kept.key);
  } catch { /* 보관에 실패해도 빈 기록으로 계속 */ }
  return { value: kept.empty(), status: 'corrupt' };
}
function save(storage: Storage | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try { storage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

export function loadLocal(storage: Storage | null, now = Date.now()): { progress: Progress; status: LoadStatus } {
  const { value, status } = load(storage, PROGRESS, now);
  return { progress: value, status };
}
export function loadBook(storage: Storage | null, now = Date.now()): { book: BookMarks; status: LoadStatus } {
  const { value, status } = load(storage, BOOK, now);
  return { book: value, status };
}
export const saveLocal = (storage: Storage | null, p: Progress): boolean => save(storage, STORAGE_KEY, p);
export const saveBook = (storage: Storage | null, b: BookMarks): boolean => save(storage, BOOK_KEY, b);

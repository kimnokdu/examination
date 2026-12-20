import { emptyProgress, parseProgress, type Progress } from '../lib/progress';

export const STORAGE_KEY = 'jg-progress-v1';
export type LoadStatus = 'ok' | 'empty' | 'corrupt' | 'unavailable';

export function getStorage(): Storage | null {
  try {
    const s = window.localStorage;
    s.setItem('__jg_probe', '1');
    s.removeItem('__jg_probe');
    return s;
  } catch {
    return null;
  }
}

export function loadLocal(storage: Storage | null, now = Date.now()): { progress: Progress; status: LoadStatus } {
  if (!storage) return { progress: emptyProgress(), status: 'unavailable' };
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return { progress: emptyProgress(), status: 'empty' };
  let parsed: Progress | null = null;
  try { parsed = parseProgress(JSON.parse(raw)); } catch { parsed = null; }
  if (parsed) return { progress: parsed, status: 'ok' };
  try {
    storage.setItem(`jg-progress-corrupt-${now}`, raw);
    storage.removeItem(STORAGE_KEY);
  } catch { /* 보관에 실패해도 빈 기록으로 계속 */ }
  return { progress: emptyProgress(), status: 'corrupt' };
}

export function saveLocal(storage: Storage | null, p: Progress): boolean {
  if (!storage) return false;
  try { storage.setItem(STORAGE_KEY, JSON.stringify(p)); return true; } catch { return false; }
}

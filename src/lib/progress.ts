import type { SubjectId } from '../content/types';

export const DAY = 86_400_000;
export const MOCK_HISTORY_LIMIT = 20;

export interface ReviewState { stage: 0 | 1; dueAt: number }
export interface QuestionRecord {
  attempts: number;
  correct: number;
  lastResult: 'correct' | 'wrong';
  lastAt: number;
  review?: ReviewState;
  bookmarked?: boolean;
  bookmarkAt?: number;
}
export interface MockSubjectResult { subject: SubjectId; correct: number; total: number; score: number }
export interface MockResult { id: string; at: number; perSubject: MockSubjectResult[]; average: number; passed: boolean; durationSec: number }
export interface Progress {
  version: 1;
  records: Record<string, QuestionRecord>;
  mockHistory: MockResult[];
  examDate?: string;
  examDateAt?: number;
  lastConceptId?: string;
  lastConceptAt?: number;
  updatedAt: number;
}

/** 새 기록에 적을 시각. 기기 시계가 뒤로 가도 앞 기록보다는 늦게 적어서, 합칠 때 새 기록이 지지 않게 한다. */
export const stampAfter = (now: number, prev = 0) => Math.max(now, prev + 1);

export function emptyProgress(now = 0): Progress {
  return { version: 1, records: {}, mockHistory: [], updatedAt: now };
}

export function parseProgress(raw: unknown): Progress | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Partial<Progress>;
  if (p.version !== 1) return null;
  if (!p.records || typeof p.records !== 'object' || Array.isArray(p.records)) return null;
  if (!Array.isArray(p.mockHistory)) return null;
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
  const records: Record<string, QuestionRecord> = {};
  for (const [id, r] of Object.entries(p.records)) {
    if (!isObj(r)) continue;
    if (typeof r.attempts !== 'number' || typeof r.lastAt !== 'number') return null;
    records[id] = r as unknown as QuestionRecord;
  }
  const mockHistory = (p.mockHistory as unknown[]).filter(
    (m): m is MockResult =>
      isObj(m) && typeof m.id === 'string' && typeof m.at === 'number' && Number.isFinite(m.at) &&
      Array.isArray(m.perSubject) && m.perSubject.every((s) => isObj(s) && typeof s.score === 'number'),
  );
  return { ...(p as Progress), records, mockHistory, updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : 0 };
}

export function isProgressEmpty(p: Progress): boolean {
  return Object.keys(p.records).length === 0 && p.mockHistory.length === 0 && !p.examDate && !p.lastConceptId;
}

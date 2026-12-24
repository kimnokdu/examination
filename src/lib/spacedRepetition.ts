import { DAY, stampAfter, type QuestionRecord } from './progress';

export function applyAnswer(prev: QuestionRecord | undefined, correct: boolean, now: number): QuestionRecord {
  const next: QuestionRecord = prev ? { ...prev } : { attempts: 0, correct: 0, lastResult: 'wrong', lastAt: now };
  next.attempts += 1;
  if (correct) next.correct += 1;
  next.lastResult = correct ? 'correct' : 'wrong';
  next.lastAt = stampAfter(now, prev?.lastAt);
  if (!correct) {
    next.review = { stage: 0, dueAt: now + DAY };
  } else if (prev?.review) {
    if (prev.review.stage === 0) next.review = { stage: 1, dueAt: now + 3 * DAY };
    else delete next.review;
  }
  return next;
}

export function isDue(rec: QuestionRecord | undefined, now: number): boolean {
  return !!rec?.review && rec.review.dueAt <= now;
}

type Records = Record<string, QuestionRecord>;

export function wrongQuestionIds(records: Records): string[] {
  return Object.entries(records)
    .filter(([, r]) => r.review)
    .sort((a, b) => a[1].review!.dueAt - b[1].review!.dueAt)
    .map(([id]) => id);
}

export function dueQuestionIds(records: Records, now: number): string[] {
  return wrongQuestionIds(records).filter((id) => isDue(records[id], now));
}

export function bookmarkedQuestionIds(records: Records): string[] {
  return Object.entries(records)
    .filter(([, r]) => r.bookmarked)
    .sort((a, b) => (b[1].bookmarkAt ?? 0) - (a[1].bookmarkAt ?? 0))
    .map(([id]) => id);
}

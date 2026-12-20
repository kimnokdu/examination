import type { Question, SubjectId } from '../content/types';
import { SUBJECT_ORDER } from '../content/subjects';
import type { MockResult, MockSubjectResult } from './progress';
import { shuffle, type Rng } from './shuffle';

const round1 = (x: number) => Math.round(x * 10) / 10;

export function buildMockExam(questions: readonly Question[], perSubject: number, rng: Rng): Question[] {
  return SUBJECT_ORDER.flatMap((s) => shuffle(questions.filter((q) => q.subject === s), rng).slice(0, perSubject));
}

export function timeLimitSec(count: number): number {
  return Math.round(count * 90);
}

export function scoreMock(
  questions: readonly Question[],
  answers: Record<string, number | undefined>,
  meta: { id: string; at: number; durationSec: number },
): MockResult {
  const perSubject: MockSubjectResult[] = SUBJECT_ORDER.map((subject) => {
    const qs = questions.filter((q) => q.subject === subject);
    const correct = qs.filter((q) => answers[q.id] === q.answer).length;
    return { subject, correct, total: qs.length, score: qs.length ? round1((correct / qs.length) * 100) : 0 };
  }).filter((r) => r.total > 0);
  const average = perSubject.length ? round1(perSubject.reduce((s, r) => s + r.score, 0) / perSubject.length) : 0;
  const passed = perSubject.length > 0 && perSubject.every((r) => r.score >= 40) && average >= 60;
  return { ...meta, perSubject, average, passed };
}

export function failedSubjects(r: MockResult): SubjectId[] {
  return r.perSubject.filter((s) => s.score < 40).map((s) => s.subject);
}

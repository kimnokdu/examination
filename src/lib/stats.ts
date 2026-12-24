import type { Concept, Question, SubjectId } from '../content/types';
import type { QuestionRecord } from './progress';

type Records = Record<string, QuestionRecord>;
export interface Accuracy { attempted: number; correct: number; rate: number | null }
export interface UnitAccuracy { subject: SubjectId; unit: string; total: number; acc: Accuracy }

export function accuracyFor(questionIds: readonly string[], records: Records): Accuracy {
  let attempted = 0;
  let correct = 0;
  for (const id of questionIds) {
    const r = records[id];
    if (!r || r.attempts === 0) continue;
    attempted++;
    if (r.lastResult === 'correct') correct++;
  }
  return { attempted, correct, rate: attempted ? correct / attempted : null };
}

export function subjectAccuracy(subject: SubjectId, questions: readonly Question[], records: Records): Accuracy {
  return accuracyFor(questions.filter((q) => q.subject === subject).map((q) => q.id), records);
}

export function unitAccuracies(concepts: readonly Concept[], questions: readonly Question[], records: Records): UnitAccuracy[] {
  const unitOf = new Map(concepts.map((c) => [c.id, c]));
  const out: UnitAccuracy[] = [];
  for (const c of concepts) {
    if (out.some((u) => u.subject === c.subject && u.unit === c.unit)) continue;
    const ids = questions
      .filter((q) => { const first = unitOf.get(q.conceptIds[0]); return first?.subject === c.subject && first.unit === c.unit; })
      .map((q) => q.id);
    out.push({ subject: c.subject, unit: c.unit, total: ids.length, acc: accuracyFor(ids, records) });
  }
  return out;
}

/** 두 문항 이상 풀었고 틀린 것이 있는 단원을 정답률이 낮은 순으로 */
export function weakUnits(concepts: readonly Concept[], questions: readonly Question[], records: Records, limit = 3): UnitAccuracy[] {
  return unitAccuracies(concepts, questions, records)
    .filter((u) => u.acc.attempted >= 2 && u.acc.correct < u.acc.attempted)
    .sort((a, b) => a.acc.rate! - b.acc.rate! || b.acc.attempted - a.acc.attempted)
    .slice(0, limit);
}

export function progressRatio(questions: readonly Question[], records: Records): number {
  if (questions.length === 0) return 0;
  return accuracyFor(questions.map((q) => q.id), records).attempted / questions.length;
}

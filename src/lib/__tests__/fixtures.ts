import type { Concept, Question, SubjectId } from '../../content/types';

export function mkQ(id: string, subject: SubjectId, answer: 0 | 1 | 2 | 3 = 0, conceptId = `${subject}-c1`): Question {
  return { id, subject, conceptIds: [conceptId], stem: id, choices: ['a', 'b', 'c', 'd'], answer, steps: [{ text: 's' }], frequency: 1 };
}
export function mkC(id: string, subject: SubjectId, unit: string): Concept {
  return { id, subject, unit, title: id, frequency: 1, summary: ['a', 'b'], formulas: [], points: [], traps: [] };
}
export function bank(perSubject: number): Question[] {
  return (['em', 'pw', 'mc', 'cc', 'kec'] as SubjectId[]).flatMap((s) =>
    Array.from({ length: perSubject }, (_, i) => mkQ(`${s}-q${i}`, s, 0)),
  );
}

import type { Concept, Question, SubjectId, VisualSpec } from './types';
import * as em from './em';
import * as pw from './pw';
import * as mc from './mc';
import * as cc from './cc';
import * as kec from './kec';

export { subjects, SUBJECT_ORDER, getSubject } from './subjects';

export const allConcepts: Concept[] = [...em.concepts, ...pw.concepts, ...mc.concepts, ...cc.concepts, ...kec.concepts];
export const allQuestions: Question[] = [...em.questions, ...pw.questions, ...mc.questions, ...cc.questions, ...kec.questions];

const conceptMap = new Map(allConcepts.map((c) => [c.id, c]));
const questionMap = new Map(allQuestions.map((q) => [q.id, q]));

export const getConcept = (id: string) => conceptMap.get(id);
export const getQuestion = (id: string) => questionMap.get(id);
export const conceptsBySubject = (s: SubjectId) => allConcepts.filter((c) => c.subject === s);
export const questionsBySubject = (s: SubjectId) => allQuestions.filter((q) => q.subject === s);
export const questionsByConcept = (conceptId: string) => allQuestions.filter((q) => q.conceptIds.includes(conceptId));
/** 해설에 보일 그림: 문항의 그림, 없으면 첫 관련 개념의 그림 */
export const questionVisual = (q: Question): VisualSpec | undefined => q.visual ?? getConcept(q.conceptIds[0])?.visual;
export const unitOfQuestion = (q: Question) => conceptMap.get(q.conceptIds[0])?.unit ?? '';

export function unitsOfSubject(s: SubjectId): { unit: string; concepts: Concept[] }[] {
  const out: { unit: string; concepts: Concept[] }[] = [];
  for (const c of conceptsBySubject(s)) {
    const g = out.find((u) => u.unit === c.unit);
    if (g) g.concepts.push(c); else out.push({ unit: c.unit, concepts: [c] });
  }
  return out;
}

export const questionsByUnit = (s: SubjectId, unit: string) =>
  questionsBySubject(s).filter((q) => unitOfQuestion(q) === unit);

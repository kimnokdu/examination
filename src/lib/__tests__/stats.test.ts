import { describe, it, expect } from 'vitest';
import { accuracyFor, subjectAccuracy, unitAccuracies, weakUnits, progressRatio } from '../stats';
import type { QuestionRecord } from '../progress';
import { mkC, mkQ } from './fixtures';

const rec = (lastResult: 'correct' | 'wrong', attempts = 1): QuestionRecord => ({ attempts, correct: lastResult === 'correct' ? 1 : 0, lastResult, lastAt: 1 });
const concepts = [mkC('em-a', 'em', '정전계'), mkC('em-b', 'em', '정자계'), mkC('pw-a', 'pw', '송전')];
const questions = [
  mkQ('q1', 'em', 0, 'em-a'), mkQ('q2', 'em', 0, 'em-a'), mkQ('q3', 'em', 0, 'em-b'),
  mkQ('q4', 'em', 0, 'em-b'), mkQ('q5', 'pw', 0, 'pw-a'), mkQ('q6', 'pw', 0, 'pw-a'),
];

describe('stats', () => {
  it('기록 없음 → rate null', () => {
    expect(accuracyFor(['q1'], {})).toEqual({ attempted: 0, correct: 0, rate: null });
  });
  it('마지막 결과 기준, attempts 0(북마크만)은 제외', () => {
    const r = accuracyFor(['q1', 'q2', 'q3'], { q1: rec('correct'), q2: rec('wrong'), q3: { ...rec('wrong', 0), bookmarked: true } });
    expect(r).toEqual({ attempted: 2, correct: 1, rate: 0.5 });
  });
  it('과목 정답률', () => {
    expect(subjectAccuracy('pw', questions, { q5: rec('correct'), q1: rec('wrong') }).rate).toBe(1);
  });
  it('단원 정답률은 개념 순서대로', () => {
    const u = unitAccuracies(concepts, questions, { q1: rec('correct') });
    expect(u.map((x) => x.unit)).toEqual(['정전계', '정자계', '송전']);
    expect(u[0]).toMatchObject({ subject: 'em', total: 2, acc: { attempted: 1, correct: 1, rate: 1 } });
  });
  it('취약 단원: 2문항 이상 푼 단원 중 낮은 순. 모두 맞힌 단원은 뺀다', () => {
    const records = { q1: rec('correct'), q2: rec('correct'), q3: rec('wrong'), q4: rec('correct'), q5: rec('wrong'), q6: rec('wrong') };
    expect(weakUnits(concepts, questions, records).map((x) => x.unit)).toEqual(['송전', '정자계']);
    expect(weakUnits(concepts, questions, { q1: rec('wrong') })).toEqual([]);
  });
  it('진도', () => {
    expect(progressRatio(questions, { q1: rec('wrong'), q2: rec('correct'), zz: rec('wrong') })).toBeCloseTo(2 / 6);
    expect(progressRatio([], {})).toBe(0);
  });
});

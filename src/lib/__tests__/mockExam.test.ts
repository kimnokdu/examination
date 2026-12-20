import { describe, it, expect } from 'vitest';
import { buildMockExam, scoreMock, timeLimitSec, failedSubjects } from '../mockExam';
import { mulberry32 } from '../shuffle';
import { bank, mkQ } from './fixtures';

const meta = { id: 'm1', at: 1, durationSec: 60 };
const answerAll = (qs: ReturnType<typeof bank>, wrongIds: string[] = []) =>
  Object.fromEntries(qs.map((q) => [q.id, wrongIds.includes(q.id) ? 1 : 0]));

describe('buildMockExam', () => {
  it('과목 순서대로 과목당 N문항', () => {
    const qs = buildMockExam(bank(8), 5, mulberry32(3));
    expect(qs).toHaveLength(25);
    expect(qs.map((q) => q.subject)).toEqual(['em', 'em', 'em', 'em', 'em', 'pw', 'pw', 'pw', 'pw', 'pw', 'mc', 'mc', 'mc', 'mc', 'mc', 'cc', 'cc', 'cc', 'cc', 'cc', 'kec', 'kec', 'kec', 'kec', 'kec']);
  });
  it('문항이 부족하면 있는 만큼', () => {
    expect(buildMockExam([mkQ('x', 'em'), mkQ('y', 'pw')], 5, mulberry32(1))).toHaveLength(2);
  });
  it('같은 시드면 같은 출제', () => {
    expect(buildMockExam(bank(8), 5, mulberry32(9)).map((q) => q.id)).toEqual(buildMockExam(bank(8), 5, mulberry32(9)).map((q) => q.id));
  });
});

describe('scoreMock', () => {
  const qs = bank(5);
  it('모두 맞히면 합격, 평균 100', () => {
    const r = scoreMock(qs, answerAll(qs), meta);
    expect(r.passed).toBe(true);
    expect(r.average).toBe(100);
    expect(r.perSubject).toHaveLength(5);
  });
  it('한 과목 20점이면 평균이 높아도 불합격(과락)', () => {
    const r = scoreMock(qs, answerAll(qs, ['em-q0', 'em-q1', 'em-q2', 'em-q3']), meta);
    expect(r.perSubject[0].score).toBe(20);
    expect(r.average).toBe(84);
    expect(r.passed).toBe(false);
    expect(failedSubjects(r)).toEqual(['em']);
  });
  it('40점은 과락 아님, 평균 60 경계는 합격', () => {
    // em 40, pw 40, mc 80, cc 80, kec 60 → 평균 60
    const wrong = ['em-q0', 'em-q1', 'em-q2', 'pw-q0', 'pw-q1', 'pw-q2', 'mc-q0', 'cc-q0', 'kec-q0', 'kec-q1'];
    const r = scoreMock(qs, answerAll(qs, wrong), meta);
    expect(r.average).toBe(60);
    expect(failedSubjects(r)).toEqual([]);
    expect(r.passed).toBe(true);
  });
  it('안 푼 문제는 오답', () => {
    const r = scoreMock(qs, {}, meta);
    expect(r.average).toBe(0);
    expect(r.passed).toBe(false);
  });
  it('제한시간 = 문항 × 90초', () => {
    expect(timeLimitSec(25)).toBe(2250);
    expect(timeLimitSec(50)).toBe(4500);
  });
});

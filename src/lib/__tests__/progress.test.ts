import { describe, it, expect } from 'vitest';
import { emptyProgress, isProgressEmpty, parseProgress, type MockResult, type QuestionRecord } from '../progress';
import { mergeProgress } from '../merge';

const mock: MockResult = { id: 'x', at: 1, perSubject: [], average: 0, passed: false, durationSec: 0 };
const rec: QuestionRecord = { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 1 };

describe('parseProgress 방어', () => {
  it('유효하지 않은 모의고사 항목은 버린다', () => {
    const parsed = parseProgress({
      ...emptyProgress(1),
      mockHistory: [null, 'x', { id: 1, at: 1 }, { id: 'n', at: Number.NaN }, { id: 'p', at: 1 }, { ...mock, id: 's', perSubject: [null] }, mock],
    })!;
    expect(parsed.mockHistory).toEqual([mock]);
    expect(() => mergeProgress(emptyProgress(), parsed)).not.toThrow();
  });
  it('객체가 아닌 문항 기록은 버린다', () => {
    const parsed = parseProgress({ ...emptyProgress(1), records: { a: null, c: 'x', b: rec } })!;
    expect(Object.keys(parsed.records)).toEqual(['b']);
    expect(() => mergeProgress(emptyProgress(), parsed)).not.toThrow();
  });
  it('읽은 절 가운데 깨진 것만 버린다', () => {
    const good = { on: true, at: 5 };
    const parsed = parseProgress({ ...emptyProgress(1), read: { 'mc/5-1': good, 'mc/5-2': null, 'mc/5-3': { on: 'yes', at: 5 }, 'mc/5-4': { on: true } } })!;
    expect(parsed.read).toEqual({ 'mc/5-1': good });
    expect(parseProgress({ ...emptyProgress(1), read: ['mc/5-1'] })!.read).toEqual({});
    expect(parseProgress(emptyProgress(1))).not.toHaveProperty('read');
  });
  it('기본서만 읽었어도 빈 기록이 아니다', () => {
    expect(isProgressEmpty({ ...emptyProgress(), lastPageId: 'mc/5-1', lastPageAt: 1 })).toBe(false);
  });
});

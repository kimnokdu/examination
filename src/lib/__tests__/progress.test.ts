import { describe, it, expect } from 'vitest';
import { emptyProgress, parseProgress, type MockResult, type QuestionRecord } from '../progress';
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
});

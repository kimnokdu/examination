import { describe, it, expect } from 'vitest';
import { DAY } from '../progress';
import { applyAnswer, isDue, dueQuestionIds, wrongQuestionIds, bookmarkedQuestionIds } from '../spacedRepetition';

const T = 1_000_000_000_000;

describe('applyAnswer', () => {
  it('처음 틀리면 1일 뒤 복습(stage 0)', () => {
    const r = applyAnswer(undefined, false, T);
    expect(r).toMatchObject({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: T, review: { stage: 0, dueAt: T + DAY } });
  });
  it('오답노트에 없는 문제를 맞히면 review 없음', () => {
    expect(applyAnswer(undefined, true, T).review).toBeUndefined();
  });
  it('stage 0 정답 → stage 1, 3일 뒤', () => {
    const r = applyAnswer({ attempts: 1, correct: 0, lastResult: 'wrong', lastAt: T, review: { stage: 0, dueAt: T + DAY } }, true, T + DAY);
    expect(r.review).toEqual({ stage: 1, dueAt: T + DAY + 3 * DAY });
    expect(r.correct).toBe(1);
  });
  it('stage 1 정답 → 졸업', () => {
    const r = applyAnswer({ attempts: 2, correct: 1, lastResult: 'correct', lastAt: T, review: { stage: 1, dueAt: T } }, true, T);
    expect(r.review).toBeUndefined();
  });
  it('stage 1 오답 → stage 0, 1일 뒤', () => {
    const r = applyAnswer({ attempts: 2, correct: 1, lastResult: 'correct', lastAt: T, review: { stage: 1, dueAt: T } }, false, T + 5);
    expect(r.review).toEqual({ stage: 0, dueAt: T + 5 + DAY });
  });
  it('북마크는 유지, 원본은 변경 없음', () => {
    const prev = { attempts: 1, correct: 1, lastResult: 'correct' as const, lastAt: T, bookmarked: true, bookmarkAt: T };
    const r = applyAnswer(prev, false, T + 1);
    expect(r.bookmarked).toBe(true);
    expect(prev.attempts).toBe(1);
  });
});

describe('목록', () => {
  const records = {
    a: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 0 as const, dueAt: T + 10 } },
    b: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 0 as const, dueAt: T + 5 } },
    c: { attempts: 1, correct: 0, lastResult: 'wrong' as const, lastAt: T, review: { stage: 1 as const, dueAt: T + DAY * 3 } },
    d: { attempts: 1, correct: 1, lastResult: 'correct' as const, lastAt: T, bookmarked: true, bookmarkAt: T + 1 },
    e: { attempts: 0, correct: 0, lastResult: 'wrong' as const, lastAt: 0, bookmarked: true, bookmarkAt: T + 2 },
  };
  it('isDue', () => {
    expect(isDue(records.a, T + 10)).toBe(true);
    expect(isDue(records.a, T + 9)).toBe(false);
    expect(isDue(records.d, T + 999)).toBe(false);
    expect(isDue(undefined, T)).toBe(false);
  });
  it('기한 지난 것만 기한 순', () => expect(dueQuestionIds(records, T + 10)).toEqual(['b', 'a']));
  it('오답 전체 기한 순', () => expect(wrongQuestionIds(records)).toEqual(['b', 'a', 'c']));
  it('북마크 최신순', () => expect(bookmarkedQuestionIds(records)).toEqual(['e', 'd']));
});

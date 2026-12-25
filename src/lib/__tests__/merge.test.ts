import { describe, it, expect } from 'vitest';
import { mergeProgress, sameProgress, stableStringify } from '../merge';
import { emptyProgress, parseProgress, isProgressEmpty, type MockResult, type Progress } from '../progress';

const mock = (id: string, at: number): MockResult => ({ id, at, perSubject: [], average: 0, passed: false, durationSec: 0 });
const P = (over: Partial<Progress>): Progress => ({ ...emptyProgress(), ...over });

describe('mergeProgress', () => {
  it('문항 기록은 lastAt 최신 쪽', () => {
    const a = P({ records: { q: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 10 } } });
    const b = P({ records: { q: { attempts: 3, correct: 2, lastResult: 'correct', lastAt: 20 } } });
    expect(mergeProgress(a, b).records.q.attempts).toBe(3);
    expect(mergeProgress(b, a).records.q.attempts).toBe(3);
  });
  it('북마크는 bookmarkAt 최신 쪽을 따로 따른다', () => {
    const a = P({ records: { q: { attempts: 1, correct: 0, lastResult: 'wrong', lastAt: 10, bookmarked: true, bookmarkAt: 30 } } });
    const b = P({ records: { q: { attempts: 3, correct: 2, lastResult: 'correct', lastAt: 20, bookmarked: false, bookmarkAt: 5 } } });
    const m = mergeProgress(a, b).records.q;
    expect(m.attempts).toBe(3);
    expect(m.bookmarked).toBe(true);
  });
  it('한쪽에만 있는 기록은 그대로', () => {
    const m = mergeProgress(P({ records: { x: { attempts: 1, correct: 1, lastResult: 'correct', lastAt: 1 } } }), P({}));
    expect(Object.keys(m.records)).toEqual(['x']);
  });
  it('모의고사는 id 합집합, 최신 20개', () => {
    const a = P({ mockHistory: Array.from({ length: 15 }, (_, i) => mock(`a${i}`, i)) });
    const b = P({ mockHistory: [mock('a3', 3), ...Array.from({ length: 10 }, (_, i) => mock(`b${i}`, 100 + i))] });
    const m = mergeProgress(a, b);
    expect(m.mockHistory).toHaveLength(20);
    expect(m.mockHistory[0].id).toBe('b9');
    expect(new Set(m.mockHistory.map((x) => x.id)).size).toBe(20);
  });
  it('시험일·마지막 개념은 변경 시각 최신 쪽, 삭제도 반영', () => {
    const a = P({ examDate: '2027-03-01', examDateAt: 10, lastConceptId: 'c1', lastConceptAt: 50 });
    const b = P({ examDate: undefined, examDateAt: 20, lastConceptId: 'c2', lastConceptAt: 40 });
    const m = mergeProgress(a, b);
    expect(m.examDate).toBeUndefined();
    expect(m.examDateAt).toBe(20);
    expect(m.lastConceptId).toBe('c1');
  });
  it('읽은 절은 절마다 나중에 바꾼 쪽, 마지막으로 연 절도 나중 쪽', () => {
    const a = P({ read: { x: { on: true, at: 10 }, y: { on: true, at: 10 } }, lastPageId: 'x', lastPageAt: 30 });
    const b = P({ read: { x: { on: false, at: 20 }, z: { on: true, at: 5 } }, lastPageId: 'z', lastPageAt: 20 });
    for (const m of [mergeProgress(a, b), mergeProgress(b, a)]) {
      expect(m.read).toEqual({ x: { on: false, at: 20 }, y: { on: true, at: 10 }, z: { on: true, at: 5 } });
      expect(m).toMatchObject({ lastPageId: 'x', lastPageAt: 30 });
    }
    expect(mergeProgress(P({}), P({}))).not.toHaveProperty('read');
  });
});

describe('비교·검증', () => {
  it('stableStringify는 키 순서와 undefined를 무시', () => {
    expect(stableStringify({ b: 1, a: { d: undefined, c: 2 } })).toBe(stableStringify({ a: { c: 2 }, b: 1 }));
  });
  it('sameProgress는 updatedAt을 무시', () => {
    expect(sameProgress(P({ updatedAt: 1 }), P({ updatedAt: 99 }))).toBe(true);
  });
  it('parseProgress는 잘못된 데이터를 거절', () => {
    expect(parseProgress(null)).toBeNull();
    expect(parseProgress({ version: 2, records: {}, mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: [], mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: { q: { attempts: 'x' } }, mockHistory: [] })).toBeNull();
    expect(parseProgress({ version: 1, records: {}, mockHistory: [] })).toEqual(emptyProgress());
  });
  it('isProgressEmpty', () => {
    expect(isProgressEmpty(emptyProgress())).toBe(true);
    expect(isProgressEmpty(P({ examDate: '2027-01-01', examDateAt: 1 }))).toBe(false);
  });
});

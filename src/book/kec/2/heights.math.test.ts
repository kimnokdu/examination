import { describe, expect, it } from 'vitest';
import { DROP, height, LINE, PLACES } from './heights.math';

describe('저압 인입선과 가공전선의 높이', () => {
  it('원칙: 인입선 5, 6.5, 3, 4 / 가공전선 6, 6.5, 3.5, 5', () => {
    expect(PLACES.map((p) => height(DROP, p, false))).toEqual([5, 6.5, 3, 4]);
    expect(PLACES.map((p) => height(LINE, p, false))).toEqual([6, 6.5, 3.5, 5]);
  });
  it('조건부: 인입선 3, 6.5, 3, 2.5 / 가공전선 6, 6.5, 3, 4', () => {
    expect(PLACES.map((p) => height(DROP, p, true))).toEqual([3, 6.5, 3, 2.5]);
    expect(PLACES.map((p) => height(LINE, p, true))).toEqual([6, 6.5, 3, 4]);
  });
  it('인입선이 가공전선보다 높은 곳은 없다', () => {
    for (const p of PLACES) for (const r of [false, true]) expect(height(DROP, p, r)).toBeLessThanOrEqual(height(LINE, p, r));
  });
});

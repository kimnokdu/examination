import { describe, expect, it } from 'vitest';
import { METHODS, perWire, sameLoss, WIRES, LOADED } from './supply.math';

describe('전기방식 비교', () => {
  it('부하 전압이 같으면 전선량은 1, 3/8, 3/4, 1/3', () => {
    expect(METHODS.map((m) => sameLoss(m, 'load').weight)).toEqual([1, 0.375, expect.closeTo(0.75, 12), expect.closeTo(1 / 3, 12)]);
  });
  it('가장 큰 선간전압이 같으면 1, 1.5, 0.75, 1', () => {
    expect(METHODS.map((m) => sameLoss(m, 'line').weight)).toEqual([1, 1.5, expect.closeTo(0.75, 12), expect.closeTo(1, 12)]);
  });
  it('손실은 방식마다 같다', () => {
    for (const basis of ['load', 'line'] as const) for (const m of METHODS) {
      const { current, area } = sameLoss(m, basis);
      expect((LOADED[m] * current ** 2) / area).toBeCloseTo(2, 12);
    }
  });
  it('1선당 전력', () => {
    expect(METHODS.map((m) => Math.round(perWire(m, 'load') * 1000) / 10)).toEqual([100, 133.3, 115.5, 150]);
    expect(METHODS.map((m) => Math.round(perWire(m, 'line') * 1000) / 10)).toEqual([100, 66.7, 115.5, 86.6]);
    expect(WIRES['34']).toBe(4);
  });
});

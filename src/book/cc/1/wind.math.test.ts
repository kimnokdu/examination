import { it, expect } from 'vitest';
import { winding, seriesH, parallelH } from './wind.math';
it('반대로 감으면 위에서 앞뒤가 바뀐다', () => {
  expect(winding(1, false)[10][2]).toBeCloseTo(0.65);
  expect(winding(1, true)[10][2]).toBeCloseTo(-0.65);
  expect(seriesH(0, true)).toBe(seriesH(0, false));
  expect(seriesH(6, false)).toBe(1);
  expect(seriesH(6, true)).toBe(25);
});
it('병렬 전압식의 해', () => {
  expect(parallelH(true)).toBeCloseTo(1 / (6 / 27 + 1 / 27));
  expect(parallelH(false)).toBeCloseTo(1 / (12 / 27 + 7 / 27));
});

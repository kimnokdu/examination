import { describe, it, expect } from 'vitest';
import { averageDc, rectifiedSample } from '../math/rectifier';

describe('정류', () => {
  it('직류 평균값 공식', () => {
    expect(averageDc('half', 100)).toBeCloseTo(45, 6);
    expect(averageDc('full', 100)).toBeCloseTo(90, 6);
    expect(averageDc('threeHalf', 100)).toBeCloseTo(117, 6);
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 6);
    expect(averageDc('full', 100, 90)).toBeCloseTo(45, 6);
  });
  it('파형 샘플', () => {
    expect(rectifiedSample('half', Math.PI / 2)).toBeCloseTo(1);
    expect(rectifiedSample('half', (3 * Math.PI) / 2)).toBe(0);
    expect(rectifiedSample('full', (3 * Math.PI) / 2)).toBeCloseTo(1);
    expect(rectifiedSample('full', Math.PI / 6, 60)).toBe(0);
    expect(rectifiedSample('threeFull', 0)).toBeGreaterThan(1.49);
  });
});

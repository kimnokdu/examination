import { describe, it, expect } from 'vitest';
import { averageDc, MAX_ALPHA, rectifiedSample } from '../math/rectifier';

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

describe('점호각을 준 3상 정류', () => {
  it('3상 전파 200 V: α = 0 → 270 V, 60° → 135 V, 120° → 0 V', () => {
    expect(averageDc('threeFull', 200, 0)).toBeCloseTo(270, 9);
    expect(averageDc('threeFull', 200, 60)).toBeCloseTo(135, 9);
    expect(averageDc('threeFull', 200, MAX_ALPHA.threeFull)).toBeCloseTo(0, 9);
  });
  it('3상 반파: 30° 까지는 cosα, 그 뒤로는 (1 + cos(α+30°))/√3', () => {
    expect(averageDc('threeHalf', 100, 30)).toBeCloseTo(117 * Math.cos(Math.PI / 6), 9);
    expect(averageDc('threeHalf', 100, 60)).toBeCloseTo(117 / Math.sqrt(3), 9);
    expect(averageDc('threeHalf', 100, MAX_ALPHA.threeHalf)).toBeCloseTo(0, 9);
  });
  it('α = 60° 인 3상 반파는 앞 상이 60° 에서 끝나고 90° 에 다음 상이 켜질 때까지 0', () => {
    const at = (deg: number) => rectifiedSample('threeHalf', (deg * Math.PI) / 180, 60);
    expect(at(59)).toBeGreaterThan(0);
    expect(at(75)).toBe(0);
    expect(at(91)).toBeCloseTo(Math.sin((91 * Math.PI) / 180), 9);
  });
});

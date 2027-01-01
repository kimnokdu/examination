import { expect, it } from 'vitest';
import { layerTop, radius, fault } from './cable.math';
it('안쪽 층이 더 길게 드러나고 단면은 한 평면이다', () => {
  for (let i = 1; i < 6; i++) {
    expect(radius[i]).toBeGreaterThan(radius[i - 1]);
    expect(layerTop(i, 0)).toBeLessThan(layerTop(i - 1, 0));
    expect(layerTop(i, 1)).toBe(1.8);
  }
});
it('두 경로의 합은 두 배 길이, 반사파는 왕복', () => {
  for (const x of [150, 900, 1050]) {
    const { other, time, ratio } = fault(x);
    expect(x / other).toBeCloseTo(ratio / (1 - ratio));
    expect(x + other).toBe(2400);
    expect(time * 80).toBe(x);
  }
});

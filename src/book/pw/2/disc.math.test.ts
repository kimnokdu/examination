import { it, expect } from 'vitest';
import { divide, center } from './disc.math';
it('중간 금구에 들어온 전류와 나간 전류가 같다', () => {
  for (const k of [0, 0.1, 0.2, 0.3]) {
    const {
      volts: [a, b, c],
      eff,
    } = divide(k);
    expect(a + b + c).toBeCloseTo(34.1);
    expect(c - b).toBeCloseTo(k * (a + b));
    expect(b - a).toBeCloseTo(k * a);
    expect(eff).toBeCloseTo(3410 / (3 * c), 1);
  }
  expect(center(0)).toBe(-center(2));
});

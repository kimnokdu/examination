import { describe, expect, it } from 'vitest';
import { force } from './coulomb-force.math';

describe('쿨롱의 힘', () => {
  it('거리가 두 배면 4분의 1, 전하가 두 배면 두 배, 부호가 다르면 당긴다', () => {
    expect(force(2, 4, 1)).toBeCloseTo(0.072);
    expect(force(2, 4, 2)).toBeCloseTo(0.018);
    expect(force(2, 2, 1)).toBeCloseTo(0.036);
    expect(force(2, -4, 1)).toBeCloseTo(-0.072);
    expect(force(2, 0, 1)).toBe(0);
  });
});

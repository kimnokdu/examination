import { describe, expect, it } from 'vitest';
import { cornerRise, GAP, WIRE_KINDS } from './gap.math';

describe('저압 가공전선과 건조물', () => {
  it('위 2, 2, 1 m / 옆 1.2, 0.8, 0.4 m', () => {
    expect(WIRE_KINDS.map((k) => GAP[k].above)).toEqual([2, 2, 1]);
    expect(WIRE_KINDS.map((k) => GAP[k].side)).toEqual([1.2, 0.8, 0.4]);
  });
  it('모서리의 원호는 수평 간격의 연장선과 만난다', () => {
    for (const k of WIRE_KINDS) {
      const { above, side } = GAP[k];
      expect(Math.hypot(side, cornerRise(above, side))).toBeCloseTo(above, 9);
      expect(cornerRise(above, side)).toBeLessThan(above);
    }
  });
});

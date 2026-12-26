import { describe, expect, it } from 'vitest';
import { current, density, SHAPES, upTo } from './spread.math';

describe('분포 부하', () => {
  it('전체 강하와 손실: 말단 1·1, 균등 1/2·1/3, 송전단 쪽 1/3·1/5, 말단 쪽 2/3·8/15', () => {
    const want = { end: [1, 1], even: [1 / 2, 1 / 3], near: [1 / 3, 1 / 5], far: [2 / 3, 8 / 15] } as const;
    for (const s of SHAPES) {
      const { drop, loss } = upTo(s, 1);
      expect(drop).toBeCloseTo(want[s][0], 5);
      expect(loss).toBeCloseTo(want[s][1], 5);
    }
  });
  it('전류는 지나온 부하만큼 줄고, 끝에서 남는 것은 0 (말단 집중은 1)', () => {
    for (const s of SHAPES) {
      expect(current(s, 0)).toBe(1);
      expect(current(s, 1)).toBe(s === 'end' ? 1 : 0);
      expect((current(s, 0.3) - current(s, 0.3001)) / 0.0001).toBeCloseTo(density(s, 0.3), 2);
    }
  });
});

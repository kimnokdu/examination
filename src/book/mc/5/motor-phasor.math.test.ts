import { describe, expect, it } from 'vitest';
import { abs, add } from './induction.math';
import { DRAW, layout, phasors } from './motor-phasor.math';

describe('유도전동기의 벡터도', () => {
  it('2차 두 강하의 합이 E1 이고, I1 = I0 + I2′, V1 = 220 V', () => {
    for (let i = 1; i <= 12; i++) {
      const v = phasors(i / 100);
      const e = add(v.dr2, v.dx2);
      expect(e[0]).toBeCloseTo(v.e1[0], 9);
      expect(e[1]).toBeCloseTo(0, 9);
      expect(abs(add(add(v.i0, v.i2), [-v.i1[0], -v.i1[1]]))).toBeLessThan(1e-9);
      expect(abs(v.v1)).toBeCloseTo(DRAW.V1, 9);
      expect((Math.atan2(-v.i2[1], v.i2[0]) * 180) / Math.PI).toBeCloseTo((Math.atan2((i / 100) * DRAW.x2, DRAW.r2) * 180) / Math.PI, 9);
    }
  });
  it('모든 장면과 막대에서 이름을 놓을 자리가 있다', () => {
    for (let i = 2; i <= 12; i++) for (let n = 1; n <= 4; n++) {
      const l = layout(i / 100, n);
      expect(l.lost).toEqual([]);
      for (const [x, y] of [l.e1, l.d2, l.d1, l.v1, l.i2, l.i0, l.i1, l.phi]) {
        expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(352);
        expect(y).toBeGreaterThan(8); expect(y).toBeLessThan(226);
      }
    }
  });
});

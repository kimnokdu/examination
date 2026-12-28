import { describe, expect, it } from 'vitest';
import { compensated, LINE } from './pf-line.math';

describe('콘덴서를 단 배전선', () => {
  it('식 두 가지가 같다', () => {
    for (const qc of [0, 350, 800, 1200]) {
      const s = compensated(qc);
      const cos = s.pf;
      const sin = s.q / s.s;
      expect(s.drop).toBeCloseTo(Math.sqrt(3) * s.i * (LINE.r * cos + LINE.x * sin), 8);
      expect(s.loss).toBeCloseTo(3 * s.i * s.i * LINE.r, 6);
    }
  });
  it('처음 값과, 손실이 가장 작은 곳은 무효전력이 0', () => {
    const before = compensated(0);
    expect([before.i, before.drop, before.loss].map((x) => Math.round(x * 10) / 10)).toEqual([96.2, 300, 27777.8]);
    expect(compensated(800).loss).toBeLessThan(compensated(750).loss);
    expect(compensated(800).loss).toBeLessThan(compensated(850).loss);
    expect(compensated(800).pf).toBeCloseTo(1, 12);
  });
});

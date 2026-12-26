import { describe, expect, it } from 'vitest';
import { MIN_ARC, at, current0, extinction, nextZero } from './arc.math';

describe('아크와 전류 0점', () => {
  it('0점은 반 주기마다 있고, 아크는 0점에서만 꺼진다', () => {
    for (let sep = 0; sep <= 1; sep += 0.01) {
      const end = extinction(sep);
      expect(Math.abs(current0(end))).toBeLessThan(1e-9);
      expect(end - sep).toBeGreaterThanOrEqual(MIN_ARC - 1e-9);
      expect(end - sep).toBeLessThan(MIN_ARC + 0.5 + 1e-9);
      expect(nextZero(end)).toBeCloseTo(end);
    }
  });
  it('닫혀 있거나 아크가 이어지면 양단 전압은 0, 꺼진 뒤에는 전류가 0이고 전압은 0에서 이어진다', () => {
    const sep = 0.4;
    const end = extinction(sep);
    for (let t = 0; t < 2; t += 0.005) {
      const n = at(t, sep);
      expect(n.arc).toBe(t >= sep && t < end);
      if (t < end) expect([n.v, n.i]).toEqual([0, current0(t)]);
      else expect(n.i).toBe(0);
    }
    expect(at(end, sep).v).toBeCloseTo(0);
    expect(at(end + 1e-4, sep).v).toBeCloseTo(0, 1);
  });
});

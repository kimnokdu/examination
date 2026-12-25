import { describe, expect, it } from 'vitest';
import { charges, counts, D0, opening, type ScopeState } from './electroscope.math';

const base: ScopeState = { sign: -1, rod: false, d: D0, ground: false, trapped: false };

describe('검전기', () => {
  it('접지하지 않으면 전하의 합은 0 그대로이고, 판에는 반대 부호, 금박에는 같은 부호가 모인다', () => {
    const q = charges({ ...base, rod: true });
    expect(q.total).toBe(0);
    expect(q.leaves).toBeLessThan(0);
    expect(q.plate).toBeCloseTo(-q.leaves);
  });
  it('접지하면 금박이 닫히고, 막대가 음이면 검전기는 양전하를 얻는다(전자를 내보낸다)', () => {
    const q = charges({ ...base, rod: true, ground: true });
    expect(q.leaves).toBe(0);
    expect(q.total).toBeGreaterThan(0);
  });
  it('손을 떼고 막대를 치우면 막대와 반대 부호가 남아 금박이 다시 벌어진다', () => {
    expect(charges({ ...base, rod: true, trapped: true }).leaves).toBeCloseTo(0);
    for (const sign of [1, -1] as const) {
      const q = charges({ ...base, sign, trapped: true });
      expect(Math.sign(q.leaves)).toBe(-sign);
      expect(Math.sign(q.plate)).toBe(-sign);
    }
  });
  it('가까울수록 많이 벌어지고, 부호와는 관계없다', () => {
    const at = (d: number) => opening(charges({ ...base, rod: true, d }).leaves);
    expect(at(0.3)).toBeGreaterThan(at(0.9));
    expect(at(0.9)).toBeGreaterThan(at(1.8));
    expect(opening(0.4)).toBeCloseTo(opening(-0.4));
    expect(opening(0)).toBe(0);
  });
  it('그린 개수의 합이 맞는다', () => {
    expect(counts({ ...base, rod: true })).toEqual({ each: -3, plate: 6 });
    expect(counts({ ...base, trapped: true })).toEqual({ each: 3, plate: 5 });
  });
});

import { describe, expect, it } from 'vitest';
import { RATED_CYCLES, breaking, capacity, making, ms } from './rating.math';

describe('차단기의 정격', () => {
  it('차단용량과 투입전류', () => {
    expect(capacity(25.8, 25)).toBeCloseTo(1117, 0);
    expect(making(25)).toBeCloseTo(62.5);
    expect(ms(3)).toBeCloseTo(50);
  });
  it('차단시간은 개극시간과 아크시간의 합이고 어느 때 트립해도 정격 3사이클 안이다', () => {
    for (let deg = 0; deg <= 360; deg += 1) {
      const b = breaking(deg);
      expect(b.total).toBeCloseTo(b.opening + b.arc);
      expect(b.end - b.trip).toBeCloseTo(b.total);
      expect(b.total).toBeLessThanOrEqual(RATED_CYCLES);
      expect(b.arc).toBeGreaterThan(0);
    }
  });
});

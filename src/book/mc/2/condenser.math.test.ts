import { expect, it } from 'vitest';
import { compensation } from './condenser.math';

it('지상 부하와 진상 부하 모두 상쇄하면 피상전력이 최소다', () => {
  for (const q of [-600, 600]) {
    expect(compensation(1 + q / 1000, q).kva).toBe(800);
    expect(compensation(1, q).kva).toBe(1000);
    for (const e of [0.2, 1.8]) {
      const m = compensation(e, q);
      expect(m.grid - q).toBeCloseTo(1000 * (1 - e));
      expect(m.kva).toBeGreaterThan(800);
    }
  }
});

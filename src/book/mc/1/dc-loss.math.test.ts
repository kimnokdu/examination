import { it, expect } from 'vitest';
import { balance, warming } from './dc-loss.math';

it('두 손실이 같은 60% 부하에서 효율이 가장 높다', () => {
  const best = balance(0.6);
  expect(best.variable).toBe(best.fixed);
  expect(best.input).toBe(6288);
  expect(balance(0).efficiency).toBe(0);
  for (let k = 0; k <= 100; k++) {
    const b = balance(k / 100);
    expect(b.input - b.output).toBeCloseTo(144 + 0.04 * k * k);
    if (k !== 60) expect(b.efficiency).toBeLessThan(best.efficiency);
  }
});

it('손실에서 방열을 뺀 전력만큼 열이 쌓인다', () => {
  for (const w of [200, 400, 600]) {
    expect(warming(0, w).stored).toBe(w);
    expect(warming(1000, w).rise).toBeCloseTo(w / 10);
    for (let t = 0; t <= 80; t++) {
      const p = warming(t, w);
      expect(p.stored + p.cooling).toBeCloseTo(w);
      expect((warming(t + 0.00001, w).rise - p.rise) * 2e7).toBeCloseTo(p.stored);
    }
  }
});

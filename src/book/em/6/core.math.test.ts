import { describe, expect, it } from 'vitest';
import { BH, coreEnergy, coreH, linearH, MU0 } from './core.math';

const sum = (B: number, n = 20000) => Array.from({ length: n }, (_, i) => coreH(((i + 0.5) * B) / n) * (B / n)).reduce((a, b) => a + b, 0);

describe('철심의 곡선', () => {
  it('에너지는 ∫H dB 다', () => {
    for (const B of [0.3, 1, 1.5, 1.7]) expect(coreEnergy(B) / sum(B)).toBeCloseTo(1, 5);
  });
  it('곧은 선은 1.6 T에서 곡선과 만나고, 휜 곡선의 넓이가 더 작다', () => {
    expect(linearH(1.6)).toBeCloseTo(coreH(1.6), 6);
    for (const B of [0.4, 1, 1.6]) {
      expect(coreEnergy(B)).toBeLessThan(0.5 * B * coreH(B));
      expect(coreEnergy(B)).toBeLessThan(0.5 * B * linearH(B));
    }
  });
  it('철심의 비투자율은 포화할수록 작아진다', () => {
    const mu = (B: number) => B / (MU0 * coreH(B));
    expect(mu(1.0)).toBeGreaterThan(2000);
    expect(mu(1.7)).toBeLessThan(mu(1.0) / 5);
    expect(BH.Bs).toBeGreaterThan(1.7);
  });
});

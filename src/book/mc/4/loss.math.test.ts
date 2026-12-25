import { describe, expect, it } from 'vitest';
import { UNITS, UNIT_PN, bestLoad, efficiency, energy, ironLoss, loadAt } from './loss.math';

describe('변압기의 손실과 효율', () => {
  it('전압이 같으면 와류손은 주파수와 무관하고 히스테리시스손은 주파수에 반비례한다', () => {
    expect(ironLoss(1, 50).pe).toBeCloseTo(ironLoss(1, 60).pe, 9);
    expect(ironLoss(1, 50).ph).toBeCloseTo(480, 9);
    expect(ironLoss(1, 50).b).toBeCloseTo(1.2, 9);
  });
  it('V/f 를 지키면 자속밀도가 그대로다', () => expect(ironLoss(0.5, 30).b).toBeCloseTo(1, 9));
  it('효율은 철손과 동손이 같은 부하에서 가장 크다(역률과 무관)', () => {
    for (const pf of [1, 0.8, 0.5]) {
      let best = 0;
      let at = 0;
      for (let i = 1; i <= 1500; i++) { const e = efficiency(10000, pf, 128, 200, i / 1000); if (e > best) { best = e; at = i / 1000; } }
      expect(at).toBeCloseTo(bestLoad(128, 200), 3);
    }
    expect(bestLoad(128, 200)).toBeCloseTo(0.8, 9);
  });
  it('전일효율: 전부하 효율이 같아도 철손이 작은 쪽이 높다', () => {
    const { low, high } = UNITS;
    expect(efficiency(UNIT_PN, 1, low.pi, low.pc, 1)).toBeCloseTo(efficiency(UNIT_PN, 1, high.pi, high.pc, 1), 12);
    const a = energy(24, low.pi, low.pc);
    const b = energy(24, high.pi, high.pc);
    expect([a.out, a.iron]).toEqual([90, 1.92]);
    expect(a.copper).toBeCloseTo(1.65, 9);
    expect((100 * a.out) / (a.out + a.iron + a.copper)).toBeCloseTo(96.18, 2);
    expect((100 * b.out) / (b.out + b.iron + b.copper)).toBeCloseTo(93.87, 2);
    expect(loadAt(7)).toBe(1);
    expect(loadAt(24)).toBe(0);
  });
});

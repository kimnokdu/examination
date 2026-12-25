import { describe, expect, it } from 'vitest';
import { apart, coulombForce, ledger, pulled, spheresEnergy, spheresForce } from './energy.math';
import { parallelPlateCapacitance } from './capacitance.math';
import { K } from './two-conductor.math';

describe('정전에너지와 정전력', () => {
  it('전하를 지키면 에너지는 간격에 비례하고 힘은 그대로, 전압을 지키면 1/k 와 1/k²', () => {
    expect(apart(3, 'Q')).toMatchObject({ W: 3, F: 1, V: 3 });
    const v = apart(2, 'V');
    expect([v.W, v.F, v.Q]).toEqual([0.5, 0.25, 0.5]);
    expect(parallelPlateCapacitance(1, 2) / parallelPlateCapacitance(1, 1)).toBeCloseTo(apart(2, 'Q').C, 12);
  });
  it('손이 한 일은 힘을 간격으로 더한 값이고, 저장 변화와 전원이 받은 것의 합이다', () => {
    for (const hold of ['Q', 'V'] as const) for (const k of [1, 1.7, 3]) {
      let work = 0;
      const n = 4000;
      // 처음의 힘 × 처음의 간격 = 처음 에너지
      for (let i = 0; i < n; i++) work += apart(1 + ((i + 0.5) / n) * (k - 1), hold).F * ((k - 1) / n);
      const l = ledger(k, hold);
      expect(l.hand).toBeCloseTo(work, 6);
      expect(l.hand).toBeCloseTo(l.stored + l.source, 12);
    }
  });
  it('힘은 전하밀도의 제곱, 에너지는 거기에 간격을 곱한 것', () => {
    expect(pulled(1.5, 1)).toEqual({ lines: 12, force: 2.25, energy: 2.25 });
    expect(pulled(2, 3)).toEqual({ lines: 16, force: 4, energy: 12 });
  });
  it('두 구: 멀면 쿨롱의 힘, 가까우면 같은 부호는 그보다 약하고 반대 부호는 그보다 세다', () => {
    const q = 1e-7;
    expect(spheresForce(0.1, 3, q, q) / coulombForce(3, q, q)).toBeCloseTo(1, 3);
    expect(spheresForce(0.1, 0.22, q, q)).toBeGreaterThan(0);
    expect(spheresForce(0.1, 0.22, q, q)).toBeLessThan(coulombForce(0.22, q, q));
    expect(spheresForce(0.1, 0.22, q, -q)).toBeLessThan(coulombForce(0.22, q, -q));
    // 아주 멀면 두 홀로 있는 구의 에너지 Q²/2C 를 더한 것
    expect(spheresEnergy(0.1, 1000, q, q)).toBeCloseTo((K * q * q) / 0.1, 6);
  });
});

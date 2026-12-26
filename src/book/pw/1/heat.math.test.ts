import { describe, expect, it } from 'vitest';
import { airRatio, efficiency, fuelUse, lowerHeat, netEta, plantEta, theoryAir } from './heat.math';

describe('열효율과 연소', () => {
  it('연료 소비량과 열효율은 서로 거꾸로다', () => {
    const B = fuelUse(500_000, 0.4, 6000);
    expect(B).toBeCloseTo(179_167, 0);
    expect(efficiency(500_000, B, 6000)).toBeCloseTo(0.4, 12);
  });
  it('탄소 1 kg에는 공기 8.89 Nm³, 수소 1 kg에는 26.7 Nm³', () => {
    expect(theoryAir(1, 0, 0, 0)).toBeCloseTo(8.89, 2);
    expect(theoryAir(0, 1, 0, 0)).toBeCloseTo(26.67, 2);
    expect(theoryAir(0, 0, 0, 1)).toBeCloseTo(3.33, 2);
    // 연료 속 산소가 수소의 8배면 수소 몫의 공기가 필요 없다
    expect(theoryAir(0, 0.01, 0.08, 0)).toBeCloseTo(0, 12);
  });
  it('남는 산소가 없으면 공기비 1', () => {
    expect(airRatio(0)).toBe(1);
    expect(airRatio(3.5)).toBeCloseTo(1.2, 3);
  });
  it('저위발열량은 물의 증발열만큼 작다', () => {
    expect(lowerHeat(6500, 0.045, 0.08)).toBeCloseTo(6209, 6);
    expect(lowerHeat(8000, 0, 0)).toBe(8000);
  });
  it('효율은 곱하고 소내분은 뺀다', () => {
    const eta = plantEta(0.88, 0.45, 0.88, 0.98);
    expect(eta).toBeCloseTo(0.3415, 4);
    expect(netEta(eta, 0.05)).toBeCloseTo(0.3244, 4);
  });
});

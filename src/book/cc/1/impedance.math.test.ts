import { describe, expect, it } from 'vitest';
import { angleDeg, magnitude } from './complex.math';
import { angularFrequency, capacitorZ, halfPowerFrequencies, inductorZ, parallelZ, resistorZ, resonantFrequency, selectivity, seriesZ, sourceCurrent } from './impedance.math';

const [L, C] = [20e-3, 50e-6];

describe('임피던스와 공진', () => {
  it('직렬 30 + j100 − j60 은 50 Ω, 53.13°', () => {
    const z = seriesZ(resistorZ(30), inductorZ(1, 100), capacitorZ(1, 1 / 60));
    expect(magnitude(z)).toBeCloseTo(50);
    expect(angleDeg(z)).toBeCloseTo(53.13, 2);
  });
  it('병렬 25, j20, −j50 에 100 V 면 5 A 가 36.87° 뒤진다', () => {
    const z = parallelZ(resistorZ(25), inductorZ(1, 20), capacitorZ(1, 1 / 50));
    expect(100 / magnitude(z)).toBeCloseTo(5);
    expect(angleDeg(z)).toBeCloseTo(36.87, 2);
  });
  it('공진에서 리액턴스가 사라지고 Q = 4', () => {
    const f0 = resonantFrequency(L, C);
    expect(angularFrequency(f0)).toBeCloseTo(1000);
    expect(sourceCurrent('series', 10, f0, 5, L, C)).toBeCloseTo(2);
    expect(sourceCurrent('parallel', 10, f0, 80, L, C)).toBeCloseTo(0.125);
    expect(selectivity('series', 5, L, C)).toBeCloseTo(4);
    expect(selectivity('parallel', 80, L, C)).toBeCloseTo(4);
  });
  it.each([['series', 8, 1 / Math.SQRT2], ['parallel', 50, Math.SQRT2]] as const)('%s: 두 주파수의 전류와 폭 f0/Q', (kind, r, ratio) => {
    const h = halfPowerFrequencies(kind, r, L, C);
    const i0 = sourceCurrent(kind, 10, resonantFrequency(L, C), r, L, C);
    for (const f of [h.low, h.high]) expect(sourceCurrent(kind, 10, f, r, L, C) / i0).toBeCloseTo(ratio);
    expect(h.high - h.low).toBeCloseTo(resonantFrequency(L, C) / selectivity(kind, r, L, C));
  });
});

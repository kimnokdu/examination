import { describe, expect, it } from 'vitest';
import { fieldOfWire } from './single-phase.math';
import { amps, BARS, density, deepDensity, enclosed, leakLines, deepFactors, depthRatio, doubleDensity, gridPower, innerShare, leakDir, partTorque, pf, regulator, REG, S_RATED, torque } from './special-cage.math';

describe('홈 속의 전류', () => {
  it('기동할 때만 위로 몰린다', () => {
    expect(depthRatio(1)).toBeCloseTo(4, 1);
    expect(deepDensity(1, 1)).toBeCloseTo(1);
    expect(deepDensity(0, 1)).toBeLessThan(0.05);
    expect(deepDensity(0, S_RATED)).toBeGreaterThan(0.9);
  });
  it('저항의 배수는 전류밀도를 적분한 손실과 같다', () => {
    // 위상까지 넣은 합은 경계의 자계로 낸다: |∫J|² = J₀²|tanh(γh)/(γh)|²
    const q = depthRatio(1);
    let loss = 0;
    const n = 4000;
    for (let i = 0; i < n; i++) loss += deepDensity((i + 0.5) / n, 1) ** 2 / n;
    const tanh2 = (Math.cosh(2 * q) - Math.cos(2 * q)) / (Math.cosh(2 * q) + Math.cos(2 * q));
    const sum2 = tanh2 / (2 * q * q);
    expect(deepFactors(1).kr).toBeCloseTo(loss / sum2, 3);
    expect(deepFactors(0.0001).kr).toBeCloseTo(1, 3);
    expect(deepFactors(0.0001).kx).toBeCloseTo(1, 3);
    expect(deepFactors(1).kx).toBeLessThan(0.5);
  });
  it('2중 농형은 기동할 때 바깥이, 운전할 때 안쪽이 더 많이 나른다', () => {
    expect(doubleDensity(1).outer).toBe(1);
    expect(innerShare(S_RATED)).toBeGreaterThan(0.8);
    expect(innerShare(1)).toBeLessThan(0.5);
    // 그림 글의 '약 3배'
    expect(density(BARS.double[1].mid, 1, 'double') / density(BARS.double[0].mid, 1, 'double')).toBeCloseTo(3, 0);
    expect(innerShare(S_RATED)).toBeGreaterThan(innerShare(1));
  });
  it('누설자속은 아래에 든 전류를 따른다: 바닥 0, 꼭대기 1, 기동할 때 줄이 적다', () => {
    for (const k of ['plain', 'deep', 'double'] as const) {
      const bars = BARS[k];
      for (const s of [S_RATED, 0.3, 1]) { expect(enclosed(bars[0].y0, s, k)).toBeCloseTo(0); expect(enclosed(bars[bars.length - 1].y1, s, k)).toBeCloseTo(1); }
      expect(leakLines(S_RATED, k).length).toBe(8);
      if (k !== 'plain') expect(leakLines(1, k).length).toBeLessThan(8);
    }
    expect(density(BARS.deep[0].y1, 1, 'deep')).toBeCloseTo(4 * Math.SQRT2, 0);
    expect(density(-1, S_RATED, 'deep')).toBeCloseTo(1, 1);
  });
  it('홈을 건너는 누설자속은 전류와 벡터곱으로 낸 방향이다', () => {
    // fieldOfWire 는 원점의 자계다. 전류가 아래(0,-1)에 있으면 그 위의 자리를 본 것이다
    expect(Math.sign(fieldOfWire(1, { x: 0, y: -1 }).x)).toBe(leakDir(1).x);
  });
});
describe('토크 곡선', () => {
  it('작은 슬립에서는 셋이 거의 같고, 기동토크는 크고 전류는 작다', () => {
    for (const k of ['deep', 'double'] as const) {
      expect(torque(S_RATED, k)).toBeCloseTo(1, 1);
      expect(torque(1, k)).toBeGreaterThan(2 * torque(1, 'plain'));
      expect(amps(1, k)).toBeLessThan(amps(1, 'plain'));
      expect(pf(S_RATED, k)).toBeLessThan(pf(S_RATED, 'plain'));
      const top = (q: typeof k | 'plain') => Math.max(...Array.from({ length: 999 }, (_, i) => torque((i + 1) / 1000, q)));
      expect(top(k)).toBeLessThan(top('plain'));
    }
  });
  it('2중 농형의 토크는 두 농형의 합이다', () => {
    for (const s of [0.03, 0.2, 1]) expect(partTorque(s, 'outer') + partTorque(s, 'inner')).toBeCloseTo(torque(s, 'double'));
  });
});
describe('유도발전기', () => {
  it('유효전력은 뒤집히고 무효전력은 그대로 받는다', () => {
    expect(gridPower(0.96).P).toBeGreaterThan(5);
    expect(gridPower(1.04).P).toBeLessThan(-5);
    for (const n of [0.94, 0.98, 1, 1.02, 1.06]) expect(gridPower(n).Q).toBeGreaterThan(3);
    expect(gridPower(1.04).shaft).toBeLessThan(gridPower(1.04).P); // 축에서 받은 것이 보낸 것보다 많다
  });
});
describe('유도전압조정기', () => {
  it('양 끝은 더하고 뺀 값이고, 단상에는 위상차가 없다', () => {
    for (const three of [true, false]) {
      expect(regulator(0, three).V2).toBeCloseTo(REG.V1 + REG.E2);
      expect(regulator(180, three).V2).toBeCloseTo(REG.V1 - REG.E2);
    }
    expect(regulator(90, true).shift).toBeGreaterThan(5);
    expect(regulator(70, false).shift).toBe(0);
  });
});

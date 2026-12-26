import { describe, expect, it } from 'vitest';
import { bundle, capacitance, chargingCurrent, chargingPower, gmd, inductance, K_C, K_L, L_IN, phaseInductance, slot, spacing, wirePath, workingC } from './line-constants.math';

describe('선로정수의 상수', () => {
  it('0.05, 0.4605, 0.02413 은 식에서 나온다', () => {
    expect(L_IN).toBeCloseTo(0.05, 12);
    expect(K_L).toBeCloseTo(0.4605, 4);
    expect(K_C).toBeCloseTo(0.02413, 5);
  });
  it('상용로그의 식은 자연로그의 식과 같다', () => {
    expect(inductance(500, 1)).toBeCloseTo(0.05 + 0.2 * Math.log(500), 10);
    // ε0 = 8.854 로 셈하면 0.2 % 안에서 같다
    const exact = ((2 * Math.PI * 8.8541878e-12) / Math.log(500)) * 1e9;
    expect(Math.abs(capacitance(500, 1) / exact - 1)).toBeLessThan(0.002);
  });
});
describe('등가선간거리', () => {
  it('정삼각형, 수평 일직선, 네 도체', () => {
    expect(spacing(2, 60).De).toBeCloseTo(2, 10);
    expect(spacing(2, 0).De).toBeCloseTo(Math.cbrt(2) * 2, 10);
    // 가운데 선을 올려도 이웃한 두 선의 거리는 D 이고, D_e 는 줄어든다
    for (const deg of [0, 20, 40, 60]) spacing(2, deg).d.slice(0, 2).forEach((v) => expect(v).toBeCloseTo(2, 10));
    expect(spacing(2, 60).De).toBeLessThan(spacing(2, 0).De);
    const s = 3;
    expect(gmd(s, s, s, s, Math.SQRT2 * s, Math.SQRT2 * s)).toBeCloseTo(2 ** (1 / 6) * s, 10);
  });
});
describe('연가', () => {
  it('세 구간에서 각 상이 세 자리를 한 번씩 지난다', () => {
    for (const p of [0, 1, 2]) expect(new Set([0, 1, 2].map((k) => slot(p, k, true))).size).toBe(3);
    for (const k of [0, 1, 2]) expect(new Set([0, 1, 2].map((p) => slot(p, k, true))).size).toBe(3);
  });
  it('연가하면 세 상이 같고 ∛2·D 의 값이다', () => {
    const want = inductance(Math.cbrt(2) * 5, 0.015);
    for (const p of [0, 1, 2]) expect(phaseInductance(p, 5, 0.015, true)).toBeCloseTo(want, 10);
    expect(phaseInductance(1, 5, 0.015, false)).toBeLessThan(phaseInductance(0, 5, 0.015, false));
  });
  it('그림의 전선은 서로 부딪치지 않는다', () => {
    const fine = (p: number) => {
      const path = wirePath(p, true);
      return path.slice(1).flatMap((b, i) => Array.from({ length: 40 }, (_, j) => b.map((v, k) => path[i][k] + ((v - path[i][k]) * j) / 40)));
    };
    const all = [0, 1, 2].map(fine);
    let near = Infinity;
    for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) for (const a of all[i]) for (const b of all[j]) near = Math.min(near, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
    expect(near).toBeGreaterThan(0.2);
  });
});
describe('정전용량과 복도체', () => {
  it('작용정전용량', () => {
    expect(workingC(0.005, 0.0013, 3)).toBeCloseTo(0.0089, 10);
    expect(workingC(0.005, 0.0013, 1)).toBeCloseTo(0.0076, 10);
  });
  it('충전용량은 ωCV² 와 같다', () => {
    expect(chargingPower(60, 0.009, 100, 154)).toBeCloseTo((2 * Math.PI * 60 * 0.009e-6 * 100 * 154000 ** 2) / 1000, 6);
    expect(chargingCurrent(60, 0.009, 100, 154)).toBeCloseTo(30.17, 1);
  });
  it('복도체의 L 은 가닥의 기하학적 평균반지름으로 셈한 것과 같다', () => {
    const [r, s, D] = [1.2, 40, 1000];
    const gmr = Math.sqrt(r * Math.exp(-0.25) * s);
    expect(bundle(2, r, s, D).L).toBeCloseTo(0.2 * Math.log(D / gmr), 10);
    expect(bundle(1, r, s, D).L).toBeCloseTo(inductance(D, r), 12);
  });
});

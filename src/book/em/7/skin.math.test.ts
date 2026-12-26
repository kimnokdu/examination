import { describe, expect, it } from 'vitest';
import { CORE, eddyLoop, eddyLoss, eddyPsi, planeWave, roundResistance, roundShare, skinDepth } from './skin.math';

describe('표피효과', () => {
  it('구리의 침투깊이는 60 Hz에서 약 8.5 mm이고, 주파수가 4배면 절반이다', () => {
    expect(skinDepth(60, 'copper') * 1000).toBeCloseTo(8.53, 2);
    expect(skinDepth(240, 'copper') / skinDepth(60, 'copper')).toBeCloseTo(0.5, 12);
  });
  it('평평한 도체의 분포는 확산 방정식 ∂²J/∂x² = 2 ∂J/∂(ωt) 를 만족한다', () => {
    const h = 1e-4;
    for (const x of [0.3, 1, 2.2]) for (const wt of [0, 1, 4]) {
      const xx = (planeWave(x + h, wt) - 2 * planeWave(x, wt) + planeWave(x - h, wt)) / h ** 2;
      expect(xx).toBeCloseTo((planeWave(x, wt + h) - planeWave(x, wt - h)) / h, 4);
    }
  });
  it('둥근 도선: 직류는 고르고, 주파수가 높으면 평평한 도체에 가까워진다', () => {
    expect(roundShare(0, 0)).toBe(1);
    expect(roundResistance(0)).toBe(1);
    expect(roundShare(0.95, 20) * Math.sqrt(0.95)).toBeCloseTo(Math.exp(-1), 2);
    expect(roundResistance(20)).toBeCloseTo(20 / 2 + 1 / 4, 1);
    // 가는 도선의 근사: 1 + q⁴/48
    expect(roundResistance(0.5)).toBeCloseTo(1 + 0.5 ** 4 / 48, 4);
    for (let u = 0; u < 1; u += 0.1) for (const q of [1, 5, 30]) expect(roundShare(u + 0.1, q)).toBeGreaterThanOrEqual(roundShare(u, q));
  });
});

describe('와전류', () => {
  it('흐름 함수는 ∇²ψ = −1 이고 가장자리에서 0이다', () => {
    const [t, w, h] = [1, 2, 0.01];
    const lap = (y: number, z: number) => (eddyPsi(y + h, z, t, w) + eddyPsi(y - h, z, t, w) + eddyPsi(y, z + h, t, w) + eddyPsi(y, z - h, t, w) - 4 * eddyPsi(y, z, t, w)) / h ** 2;
    expect(lap(0.1, 0.3)).toBeCloseTo(-1, 1);
    expect(eddyPsi(0.5, 0.4, t, w)).toBeCloseTo(0, 6);
    expect(eddyPsi(0.2, 1, t, w)).toBeCloseTo(0, 6);
  });
  it('와전류의 길은 판 속에 있고 y 에서 z 쪽으로 돈다', () => {
    for (const n of [1, 2, 4, 8]) {
      const t = CORE.side / n;
      const loop = eddyLoop(0.4, t, CORE.side);
      for (const [y, z] of loop) { expect(Math.abs(y)).toBeLessThan(t / 2); expect(Math.abs(z)).toBeLessThan(CORE.side / 2); }
      expect(loop[0][0] * loop[24][1]).toBeGreaterThan(0);
    }
  });
  it('나눌수록 손실이 줄고, 얇아지면 장수의 제곱에 반비례한다', () => {
    expect(eddyLoss(1)).toBeCloseTo(1, 12);
    expect(eddyLoss(32) / eddyLoss(64)).toBeGreaterThan(3.9);
    expect(eddyLoss(32) / eddyLoss(64)).toBeLessThan(4);
    // 정사각형 단면의 알려진 값 0.1406 a⁴ 와 맞춘다: ∫ψ = 0.1406/4 · 2⁴
    let sum = 0; const m = 40;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) sum += eddyPsi(-1 + (2 * i + 1) / m, -1 + (2 * j + 1) / m, 2, 2);
    expect((sum * 4) / m ** 2).toBeCloseTo((0.1406 / 4) * 16, 2);
  });
});

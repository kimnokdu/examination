import { describe, expect, it } from 'vitest';
import { brushEmf, coilCharge, coilEmf, conductorEmf, conductorForce, conductorWay, inducedEmf, leftSide, loadCharge, rippleRange, seriesEmf, seriesMean, TAU } from './dc-emf.math';

describe('직류기의 방향', () => {
  it('N극(왼쪽) 앞의 도체는 아래로 가며 앞쪽으로, S극(오른쪽) 앞의 도체는 위로 가며 뒤쪽으로 기전력이 생긴다', () => {
    expect(conductorWay(Math.PI)[1]).toBeCloseTo(-1); expect(conductorEmf(Math.PI)).toBeCloseTo(1);
    expect(conductorWay(0)[1]).toBeCloseTo(1); expect(conductorEmf(0)).toBeCloseTo(-1);
    expect(conductorEmf(Math.PI / 2)).toBeCloseTo(0);
  });
  it('발전기의 전류가 받는 힘은 언제나 도는 쪽과 반대다(에너지는 축에서 온다)', () => {
    for (let i = 0; i < 24; i++) {
      const th = (i / 24) * TAU + 0.01;
      const [f, v] = [conductorForce(conductorEmf(th)), conductorWay(th)];
      expect(f[0] * v[0] + f[1] * v[1]).toBeLessThan(0);
    }
  });
});
describe('정류자', () => {
  it('왼쪽 브러시는 늘 N극 쪽 도체에 닿아 전압이 음이 되지 않는다', () => {
    for (let i = 1; i < 72; i++) {
      const phi = (i / 72) * TAU + 0.001;
      expect(brushEmf(phi, 'commutator')).toBeCloseTo(Math.abs(Math.sin(phi)));
      expect(brushEmf(phi, 'rings')).toBeCloseTo(Math.sin(phi));
    }
    expect([leftSide(1), leftSide(4)]).toEqual([1, 2]);
  });
  it('흐른 양을 미분하면 전류다', () => {
    const d = 1e-4;
    for (const phi of [0.4, 2, 3.6, 5.5, 8]) {
      expect((coilCharge(phi + d) - coilCharge(phi - d)) / (2 * d)).toBeCloseTo(coilEmf(phi), 5);
      for (const k of ['commutator', 'rings'] as const) expect((loadCharge(phi + d, k) - loadCharge(phi - d, k)) / (2 * d)).toBeCloseTo(brushEmf(phi, k), 5);
    }
  });
});
it('코일이 늘수록 맥동이 준다', () => {
  const r = [1, 2, 4, 12].map((n) => rippleRange(n).map((v) => Math.round(v * 1000) / 10));
  expect(r).toEqual([[0, 157.1], [78.5, 111.1], [94.8, 102.6], [99.4, 100.3]]);
  let s = 0; for (let i = 0; i < 1000; i++) s += seriesEmf((i / 1000) * Math.PI, 4) / 1000;
  expect(s).toBeCloseTo(seriesMean(4), 4);
});
it('유기기전력: 도체 하나의 평균 Blv 를 직렬로 모은 값과 같다', () => {
  const [p, Z, phi, N, a, D, l] = [6, 300, 0.02, 600, 2, 0.4, 0.25];
  const B = (p * phi) / (Math.PI * D * l), v = (Math.PI * D * N) / 60;
  expect((Z / a) * B * l * v).toBeCloseTo(inducedEmf(p, Z, phi, N, a));
  expect(inducedEmf(p, Z, phi, N, a)).toBeCloseTo(180);
  expect(inducedEmf(4, 500, 0.01, 1200, 4)).toBeCloseTo(100);
});

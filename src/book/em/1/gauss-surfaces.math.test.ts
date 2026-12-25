import { expect, it } from 'vitest';
import { ARROW, EPS0, gauss, THIN, THIN_FROM, type Source } from './gauss-surfaces.math';

it('전계에 넓이를 곱하면 거리에 관계없이 Q/ε₀ 다', () => {
  for (const s of ['point', 'line', 'sheet'] as Source[]) for (const r of [0.5, 1, 1.37, 2]) {
    const g = gauss(s, r);
    expect(g.flux).toBeCloseTo(g.enclosed / EPS0, 6);
  }
});
it('거리를 두 배로 하면 점은 1/4, 선은 1/2, 면은 그대로다', () => {
  expect(gauss('point', 2).E / gauss('point', 1).E).toBeCloseTo(1 / 4);
  expect(gauss('line', 2).E / gauss('line', 1).E).toBeCloseTo(1 / 2);
  expect(gauss('sheet', 2).E / gauss('sheet', 1).E).toBeCloseTo(1);
});
it('1 m 에서 점전하는 약 9 V/m, 선전하는 약 18 V/m, 면전하는 약 56.5 V/m', () => {
  expect(gauss('point', 1).E).toBeCloseTo(8.99, 1);
  expect(gauss('line', 1).E).toBeCloseTo(17.98, 1);
  expect(gauss('sheet', 1).E).toBeCloseTo(56.47, 1);
});
it('가는 화살표는 가장 가까운 면(0.5 m)도 뚫지 않고, 가장 짧은 전계 화살표보다 길지 않다', () => {
  expect(0.5 * THIN_FROM + THIN).toBeLessThan(0.5);
  for (const source of ['line', 'sheet'] as Source[]) expect(THIN).toBeLessThanOrEqual((ARROW * gauss(source, 2).E) / gauss(source, 1).E);
});

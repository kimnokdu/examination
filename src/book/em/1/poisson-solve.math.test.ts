import { expect, it } from 'vitest';
import { D, EPS0, field, potential, sheets, type Plates } from './poisson-solve.math';

const CASES: Plates[] = [{ rho: 0, v0: 100 }, { rho: 0.8, v0: 0 }, { rho: -0.6, v0: 40 }];

it('경계조건, 전계는 전위의 기울기, 전계의 기울기는 ρ/ε₀', () => {
  for (const p of CASES) {
    expect(potential(p, 0)).toBeCloseTo(p.v0, 9);
    expect(potential(p, D)).toBeCloseTo(0, 9);
    const h = 1e-5;
    for (const x of [0.02, 0.05, 0.08]) {
      expect(-(potential(p, x + h) - potential(p, x - h)) / (2 * h)).toBeCloseTo(field(p, x), 4);
      expect((field(p, x + h) - field(p, x - h)) / (2 * h) / ((p.rho * 1e-6) / EPS0 || 1)).toBeCloseTo(p.rho ? 1 : 0, 4);
    }
  }
});
it('가우스의 정리: 두 판의 전하와 공간전하의 합은 0', () => {
  for (const p of CASES) {
    const [a, b] = sheets(p);
    expect(a + b + p.rho * 1e3 * D).toBeCloseTo(0, 9);
    expect(a).toBeCloseTo(EPS0 * field(p, 0) * 1e9, 0);
    expect(b).toBeCloseTo(-EPS0 * field(p, D) * 1e9, 0);
  }
});
it('두 판이 0 V 면 한가운데가 가장 높고 전계가 0', () => {
  const p = { rho: 0.8, v0: 0 };
  expect(field(p, D / 2)).toBeCloseTo(0, 6);
  expect(potential(p, D / 2)).toBeCloseTo((0.8e-6 * D * D) / (8 * EPS0), 6);
});

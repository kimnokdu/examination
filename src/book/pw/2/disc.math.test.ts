import { it, expect } from 'vitest';
import source from './2-2.md?raw';
import { chain, divide, shares, TEN } from './disc.math';
it('중간 금구에 들어온 전류와 나간 전류가 같다', () => {
  for (const k of [0, 0.1, 0.2, 0.3]) {
    const {
      volts: [a, b, c],
      eff,
    } = divide(k);
    expect(a + b + c).toBeCloseTo(34.1);
    expect(c - b).toBeCloseTo(k * (a + b));
    expect(b - a).toBeCloseTo(k * a);
    expect(eff).toBeCloseTo(3410 / (3 * c), 1);
  }
});

it('여러 장의 셈도 금구마다 전류가 맞고, 세 장에 전선 쪽 용량이 없으면 본문의 비와 같다', () => {
  for (const [n, k, m] of [[3, 0.1, 0], [10, 0.1, 0.02], [10, 0.1, 0.04], [7, 0.2, 0.03]]) {
    const u = chain(n, k, m);
    expect(u.reduce((a, b) => a + b)).toBeCloseTo(1, 12);
    let v = 0;
    for (let i = 0; i < n - 1; i++) {
      v += u[i];
      expect(u[i] + k * v).toBeCloseTo(u[i + 1] + m * (1 - v), 12);
    }
  }
  const [a, b, c] = chain(3, 0.1, 0);
  expect(b / a).toBeCloseTo(1.1);
  expect(c / a).toBeCloseTo(1.31);
});

it('전압이 가장 작은 장과 가장 큰 장은 본문이 말한 자리다', () => {
  expect([0, 0.01, 0.02, 0.03, 0.04].map((m) => shares(m).least)).toEqual([1, 2, 3, 4, 4]);
  for (const m of [0, 0.01, 0.02, 0.03, 0.04]) {
    const { percent, most } = shares(m);
    expect(most).toBe(TEN.n);
    expect(Math.round(percent.reduce((a, b) => a + b) * 10)).toBe(1000);
  }
  const { percent } = shares(0.02);
  expect(source).toContain(`첫째 장은 ${percent[0].toFixed(1)}%, 셋째 장은 ${percent[2].toFixed(1)}%, 열째 장은 ${percent[9].toFixed(1)}%`);
  expect(source).toContain('철탑 쪽에서 약 3분의 1 되는 장');
});

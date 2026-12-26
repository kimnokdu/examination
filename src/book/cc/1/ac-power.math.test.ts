import { describe, expect, it } from 'vitest';
import { complex, DEG, fromPolar, instantOf } from './complex.math';
import { complexPower, corrected, instantPower, loadEfficiency, loadPower } from './ac-power.math';

describe('교류 전력', () => {
  it.each([-60, 0, 37, 90])('θ=%i°: 순시전력의 평균은 VI cosθ 이고 둘로 나눈 합과 같다', (theta) => {
    let sum = 0;
    for (let k = 0; k < 360; k++) {
      const p = instantPower(100, 10, theta, k * DEG);
      expect(p.total).toBeCloseTo(p.active + p.reactive);
      expect(p.total).toBeCloseTo(instantOf(fromPolar(100, 0), k * DEG) * instantOf(fromPolar(10, -theta), k * DEG));
      sum += p.total;
    }
    expect(sum / 360).toBeCloseTo(1000 * Math.cos(theta * DEG));
  });
  it('복소전력은 지상이 +', () => {
    const s = complexPower(fromPolar(100, 30), fromPolar(10, -30));
    expect(s.re).toBeCloseTo(500);
    expect(s.im).toBeCloseTo(866.03, 2);
  });
  it('역률 0.6 의 12 kW 에 7 kvar 를 달면 0.8', () => {
    const r = corrected(12, 0.6, 7);
    expect(r.q1).toBeCloseTo(16);
    expect(r.q).toBeCloseTo(9);
    expect(r.s).toBeCloseTo(15);
    expect(r.pf).toBeCloseTo(0.8);
    expect(7000 / (2 * Math.PI * 60 * 200 ** 2) * 1e6).toBeCloseTo(464.2, 1);
  });
  it('효율은 켤레로 맞추면 50%, 순저항 |Z_g| 면 13/18', () => {
    expect(loadEfficiency(5, 5)).toBe(0.5);
    expect(Math.round(loadEfficiency(5, Math.hypot(5, 12)) * 100)).toBe(72);
  });
  it('켤레 부하가 가장 크고, 순저항이면 |Z_g| 에서 가장 크다', () => {
    const best = loadPower(100, 5, 12, 5, -12);
    expect(best).toBeCloseTo(500);
    for (const [r, x] of [[4, -12], [6, -12], [5, -11], [5, -13]]) expect(loadPower(100, 5, 12, r, x)).toBeLessThan(best);
    const only = loadPower(100, 5, 12, 13, 0);
    expect(only).toBeCloseTo(277.8, 1);
    for (const r of [12, 14]) expect(loadPower(100, 5, 12, r, 0)).toBeLessThan(only);
    expect(complex(5, 12)).toEqual({ re: 5, im: 12 });
  });
});

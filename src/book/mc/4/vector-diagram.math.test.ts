import { describe, expect, it } from 'vitest';
import { absC, argC, I_IRON, I_MAG, layout, phasors, R, X } from './vector-diagram.math';

describe('벡터도', () => {
  it('지상이면 전류가 V₂′ 보다 늦고 진상이면 앞선다', () => {
    expect(argC(phasors(1, 37).i2)).toBeCloseTo(-37, 9);
    expect(argC(phasors(1, -37).i2)).toBeCloseTo(37, 9);
  });
  it('x 의 강하는 전류보다 90° 앞서고 r 의 강하는 같은 쪽이다', () => {
    const p = phasors(0.8, 30);
    expect(argC(p.dr2)).toBeCloseTo(argC(p.i2), 9);
    expect(argC(p.dx2) - argC(p.i2)).toBeCloseTo(90, 9);
    expect(argC(p.dx1) - argC(p.i1)).toBeCloseTo(90, 9);
  });
  it('막대의 모든 짝에서 이름이 화살표와 다른 이름에 걸리지 않는 자리를 찾는다', () => {
    const lost: string[] = [];
    for (let n = 1; n <= 5; n++) for (let i = 0; i <= 20; i++) for (let theta = -60; theta <= 60; theta++) {
      const l = layout(i / 20, theta, n).lost;
      if (l.length) lost.push(`n=${n} m=${i / 20} θ=${theta} ${l.join()}`);
    }
    expect(lost).toEqual([]);
  });
  it('회로의 식: V₁ = E + I₁(r₁ + jx₁), I₁ = I₀ + I₂′', () => {
    const p = phasors(0.6, 20);
    expect(p.v1[0]).toBeCloseTo(p.e[0] + p.i1[0] * R - p.i1[1] * X, 9);
    expect(p.v1[1]).toBeCloseTo(p.e[1] + p.i1[1] * R + p.i1[0] * X, 9);
    expect(p.i1[0]).toBeCloseTo(p.i0[0] + p.i2[0], 9);
  });
  it('무부하면 I₁ = I₀ 이고 I₀ 는 φ 보다 조금 앞선다', () => {
    const p = phasors(0, 30);
    expect(p.i1).toEqual(p.i0);
    expect(absC(p.i0)).toBeCloseTo(Math.hypot(I_IRON, I_MAG), 9);
    expect(argC(p.i0) - p.fluxDeg).toBeCloseTo((Math.atan(I_IRON / I_MAG) * 180) / Math.PI, 9);
  });
});

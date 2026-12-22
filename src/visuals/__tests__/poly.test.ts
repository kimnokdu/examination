import { describe, it, expect } from 'vitest';
import { cubicRoots, routhColumn, signChanges, type Complex } from '../math/poly';

const at = (z: Complex, a: number, b: number, c: number) => {
  const mul = (p: Complex, q: Complex): Complex => ({ re: p.re * q.re - p.im * q.im, im: p.re * q.im + p.im * q.re });
  const z2 = mul(z, z);
  const z3 = mul(z2, z);
  return Math.hypot(z3.re + a * z2.re + b * z.re + c, z3.im + a * z2.im + b * z.im);
};

describe('s³ + 2s² + 3s + K 의 근', () => {
  it.each([-2, 0, 3, 6, 8, 10])('K = %s: 세 근이 모두 방정식을 만족한다', (K) => {
    for (const z of cubicRoots(2, 3, K)) expect(at(z, 2, 3, K)).toBeLessThan(1e-9);
  });
  it('K = 6 이면 −2, ±j√3', () => {
    const [r, p, q] = cubicRoots(2, 3, 6);
    expect(r.re).toBeCloseTo(-2, 9);
    expect(p.re).toBeCloseTo(0, 9);
    expect(Math.abs(p.im)).toBeCloseTo(Math.sqrt(3), 9);
    expect(q.im).toBeCloseTo(-p.im, 12);
  });
  it('실근 세 개도 구한다: (s+1)(s+2)(s+3)', () => {
    expect(cubicRoots(6, 11, 6).map((z) => z.re).sort((a, b) => a - b).map((v) => Number(v.toFixed(6)))).toEqual([-3, -2, -1]);
  });
});

describe('루스표 1열', () => {
  it('1, 2, (6−K)/2, K', () => {
    expect(routhColumn(2, 3, 3)).toEqual([1, 2, 1.5, 3]);
    expect(routhColumn(2, 3, 8)).toEqual([1, 2, -1, 8]);
  });
  it.each([[3, 0], [8, 2], [-2, 1]])('K = %s 이면 부호 변화 %s번 = 우반면 근의 수', (K, n) => {
    expect(signChanges(routhColumn(2, 3, K))).toBe(n);
    expect(cubicRoots(2, 3, K).filter((z) => z.re > 1e-9)).toHaveLength(n);
  });
});

import { describe, expect, it } from 'vitest';
import { CRITICAL, firstColumn, hurwitz, moving, movingColumn, rightRoots, roots, routh, signChanges } from './routh.math';

describe('근과 루스표', () => {
  it('수치로 찾은 근을 곱하면 원래 다항식이 된다', () => {
    for (const z of roots([1, 2, 3, 8, 2])) {
      const [a, b] = [z.re, z.im];
      let [re, im] = [0, 0];
      for (const k of [1, 2, 3, 8, 2]) [re, im] = [re * a - im * b + k, re * b + im * a];
      expect(Math.hypot(re, im)).toBeLessThan(1e-8);
    }
  });
  it('첫 열의 부호 바뀐 횟수는 오른쪽 반평면의 근의 수다', () => {
    // 2~5차 다항식을 정해진 차례로 많이 만든다
    let seed = 7;
    const next = () => { seed = (seed * 48271) % 2147483647; return (seed % 19) - 6; };
    let tried = 0;
    for (let i = 0; i < 600; i++) {
      const c = [1, ...Array.from({ length: 2 + (i % 4) }, next)];
      const t = routh(c);
      if (t.eps !== null || t.zero !== null || c[c.length - 1] === 0 || roots(c).some((z) => Math.abs(z.re) < 1e-3)) continue;
      tried++;
      expect(signChanges(firstColumn(c)), c.join()).toBe(rightRoots(c));
    }
    expect(tried).toBeGreaterThan(300);
  });
  it('본문의 예', () => {
    expect(rightRoots([1, 1, 2, 8])).toBe(2);
    firstColumn([1, 2, 7, 4, 3]).forEach((v, i) => expect(v).toBeCloseTo([1, 2, 5, 2.8, 3][i], 12));
    expect(rightRoots([1, 2, 7, 4, 3])).toBe(0);
    expect(firstColumn([1, 2, 3, 8, 2])).toEqual([1, 2, -1, 12, 2]);
    expect(rightRoots([1, 2, 3, 8, 2])).toBe(2);
    expect(firstColumn([1, 4, 5, 30])).toEqual([1, 4, -2.5, 30]);
    expect(rightRoots([1, 4, 5, 30])).toBe(2);
  });
  it('첫 칸만 0이면 ε 으로 바꾸어 세어도 근의 수와 같다', () => {
    const c = [1, 2, 3, 6, 4];
    expect(routh(c).eps).toBe(2);
    expect(signChanges(firstColumn(c))).toBe(2);
    expect(rightRoots(c)).toBe(2);
  });
  it('한 행이 모두 0이면 보조방정식의 근이 허수축에 있다', () => {
    for (const [c, w, col] of [[[1, 3, 4, 12], 2, [1, 3, 6, 12]], [[1, 1, 5, 4, 4], 2, [1, 1, 1, 2, 4]]] as const) {
      expect(routh(c).zero).not.toBeNull();
      expect(firstColumn(c)).toEqual(col);
      expect(roots(c).filter((z) => Math.abs(z.re) < 1e-7 && Math.abs(Math.abs(z.im) - w) < 1e-7)).toHaveLength(2);
      expect(rightRoots(c)).toBe(0);
    }
  });
  it('허위츠의 행렬식은 모두 양수일 때만 안정하고, 이웃한 비가 루스표의 첫 열이다', () => {
    for (const c of [[1, 2, 7, 4, 3], [1, 2, 3, 8, 2], [1, 6, 8, 20], [1, 1, 2, 8]]) {
      const d = hurwitz(c);
      expect(d.every((v) => v > 0)).toBe(rightRoots(c) === 0);
      const col = firstColumn(c);
      d.forEach((v, i) => expect(v / (i ? d[i - 1] : 1)).toBeCloseTo(col[i + 1], 9));
    }
  });
  it('s(s+1)(s+4)+K 는 0 < K < 20 에서 안정하고 K = 20 에서 ±j2 를 지난다', () => {
    for (const K of [0.5, 10, 19.5]) expect(rightRoots(moving(K))).toBe(0);
    expect(rightRoots(moving(21))).toBe(2);
    expect(rightRoots(moving(-1))).toBe(1);
    const at = roots(moving(CRITICAL.K)).filter((z) => Math.abs(z.im) > 1);
    for (const z of at) { expect(z.re).toBeCloseTo(0, 8); expect(Math.abs(z.im)).toBeCloseTo(CRITICAL.w, 8); }
  });
  it('root-move 의 첫 열은 K = 0 과 20 에서만 0이 나오고 그 앞뒤에서 부호가 맞다', () => {
    const shown = (K: number) => movingColumn(K).map((v) => Number(v.toFixed(2)));
    expect(shown(-0.5)).toEqual([1, 5, 4.1, -0.5]);
    expect(shown(0)).toEqual([1, 5, 4, 0]);
    expect(shown(0.5)).toEqual([1, 5, 3.9, 0.5]);
    expect(shown(19.5)).toEqual([1, 5, 0.1, 19.5]);
    expect(shown(20)).toEqual([1, 5, 0, 20]);
    expect(shown(20.5)).toEqual([1, 5, -0.1, 20.5]);
    for (let K = -5; K <= 40; K += 0.5) {
      expect(shown(K).filter((v) => v === 0).length).toBe(K === 0 || K === 20 ? 1 : 0);
      if (K !== 0 && K !== 20) {
        expect(signChanges(movingColumn(K))).toBe(rightRoots(moving(K)));
        movingColumn(K).forEach((v, i) => expect(v).toBeCloseTo(firstColumn(moving(K))[i], 9));
      }
    }
  });
});

import { describe, expect, it } from 'vitest';
import { addC, complex, magnitude, mulC, type Complex } from '../../cc/1/complex.math';
import { split } from '../../cc/1/sequence.math';
import { compare, healthy, reactance, solve, KINDS, type Kind } from './fault-seq.math';

const zero = (z: Complex) => expect(magnitude(z)).toBeCloseTo(0, 10);
const same = (a: Complex, b: Complex) => { expect(a.re).toBeCloseTo(b.re, 10); expect(a.im).toBeCloseTo(b.im, 10); };
const sub = (a: Complex, b: Complex) => ({ re: a.re - b.re, im: a.im - b.im });
/** 저항이 섞인 임피던스에서도 고장 조건이 맞아야 한다 */
const SETS = [
  [complex(0, 2), complex(0, 1), complex(0, 1)],
  [complex(0, 0.2), complex(0, 1), complex(0, 0.7)],
  [complex(0.3, 3.1), complex(0.1, 1.4), complex(0.2, 0.9)],
];
const each = (kind: Kind, check: (s: ReturnType<typeof solve>) => void) => SETS.forEach(([z0, z1, z2]) => check(solve(kind, z0, z1, z2)));

describe('대칭분에서 되돌린 상의 값이 고장 조건을 만족한다', () => {
  it('1선 지락(a상): I_b = I_c = 0, V_a = 0', () => each('lg', ({ phaseI, phaseV }) => { zero(phaseI[1]); zero(phaseI[2]); zero(phaseV[0]); }));
  it('선간 단락(b-c): I_a = 0, I_b = −I_c, V_b = V_c', () => each('ll', ({ i, phaseI, phaseV }) => {
    zero(phaseI[0]); zero(addC(phaseI[1], phaseI[2])); zero(sub(phaseV[1], phaseV[2])); zero(i[0]);
    expect(magnitude(phaseI[1])).toBeCloseTo(Math.sqrt(3) * magnitude(i[1]), 10);
  }));
  it('2선 지락(b-c-땅): I_a = 0, V_b = V_c = 0, 세 대칭분 전압이 같다', () => each('llg', ({ i, v, phaseI, phaseV }) => {
    zero(phaseI[0]); zero(phaseV[1]); zero(phaseV[2]); same(v[0], v[1]); same(v[1], v[2]);
    zero(addC(addC(i[0], i[1]), i[2]));
    same(addC(phaseI[1], phaseI[2]), mulC(complex(3), i[0]));
  }));
  it('3상 단락: 상전압 0, 전류의 합 0, 정상분만', () => each('lll', ({ i, phaseI, phaseV }) => {
    phaseV.forEach(zero); zero(i[0]); zero(i[2]); zero(addC(addC(phaseI[0], phaseI[1]), phaseI[2]));
  }));
  it('상의 값을 다시 나누면 처음의 대칭분이다', () => {
    for (const { value } of KINDS) each(value, ({ i, v, phaseI, phaseV }) => { split(phaseI).forEach((x, k) => same(x, i[k])); split(phaseV).forEach((x, k) => same(x, v[k])); });
  });
});

describe('본문에 적은 값', () => {
  it('X_0 = X_1 이면 1선 지락전류 = 3상 단락전류, 선간 단락은 √3/2 배', () => {
    const list = compare(1);
    expect(list.map((x) => x.phase)).toEqual([expect.closeTo(1, 10), expect.closeTo(Math.sqrt(3) / 2, 10), expect.closeTo(1, 10), expect.closeTo(1, 10)]);
  });
  it('1선 지락전류는 3/(2+k), 2선 지락의 지락전류는 3/(1+2k)', () => {
    for (const k of [0.2, 0.5, 1, 2, 4]) {
      const [lg, , llg] = compare(k);
      expect(lg.phase).toBeCloseTo(3 / (2 + k), 10);
      expect(lg.ground).toBeCloseTo(3 / (2 + k), 10);
      expect(llg.ground).toBeCloseTo(3 / (1 + 2 * k), 10);
      expect(lg.phase > 1).toBe(k < 1);
    }
    expect(compare(0.5, 0.5)[0].phase).toBeCloseTo(3 / (2 + 0.5 + 1.5), 10);
  });
  it('건전상 전압: k = 1 이면 평소 그대로, 아주 크면 √3 배', () => {
    expect(healthy(1)).toBeCloseTo(1, 10);
    expect(healthy(1e7)).toBeCloseTo(Math.sqrt(3), 5);
    expect(healthy(0.2)).toBeLessThan(1);
  });
  it('2선 지락의 상 전류는 k 가 작으면 3상 단락보다 크다', () => {
    expect(magnitude(reactance('llg', 1e-9).phaseI[1])).toBeCloseTo(Math.sqrt(3), 6);
    expect(compare(0.5)[2].phase).toBeGreaterThan(1);
    expect(compare(2)[2].phase).toBeLessThan(1);
  });
});

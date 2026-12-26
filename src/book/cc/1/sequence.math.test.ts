import { describe, expect, it } from 'vitest';
import { complexPower } from './ac-power.math';
import { angleDeg, complex, fromPolar, magnitude, mulC, type Complex } from './complex.math';
import { subC, sum } from './three-phase.math';
import { A, A2, CASES, VOLTS, groundFault, join, parts, split, unbalance } from './sequence.math';

const same = (x: Complex, y: Complex) => expect(magnitude(subC(x, y))).toBeCloseTo(0);
const [O, E1] = [complex(0), complex(100)];

describe('대칭좌표법', () => {
  it('a 연산자', () => {
    same(mulC(A, A), A2);
    same(mulC(A2, A), complex(1));
    same(sum(complex(1), A, A2), O);
    same(A2, complex(-0.5, -Math.sqrt(3) / 2));
  });
  it('나누었다 더하면 처음 값이 된다', () => {
    for (const { value } of CASES) join(split(VOLTS[value])).forEach((z, k) => same(z, VOLTS[value][k]));
  });
  it('평형은 정상분만, b와 c를 바꾸면 역상분만', () => {
    const [e0, e1, e2] = split(VOLTS.even);
    same(e0, O); same(e1, E1); same(e2, O);
    same(split(VOLTS.swap)[2], E1);
    same(split(VOLTS.swap)[1], O);
  });
  it('제각각은 49.3, 68.6, 40.7 V 로 셋 다 보이고 정상분이 가장 크다', () => {
    expect(split(VOLTS.skew).map((z) => Math.round(magnitude(z) * 10) / 10)).toEqual([49.3, 68.6, 40.7]);
  });
  it('a상이 0이면 크기는 33.3, 66.7, 33.3', () => {
    const [v0, v1, v2] = split(VOLTS.lost);
    expect(magnitude(v0)).toBeCloseTo(100 / 3);
    expect(magnitude(v1)).toBeCloseTo(200 / 3);
    expect(magnitude(v2)).toBeCloseTo(100 / 3);
    expect(unbalance(VOLTS.lost)).toBeCloseTo(0.5);
  });
  it('예제 2: 불평형률 20%', () => {
    const v = [fromPolar(60, 0), fromPolar(120, -120), fromPolar(120, 120)] as const;
    const [v0, v1, v2] = split(v);
    same(v0, complex(-20)); same(v1, E1); same(v2, complex(-20));
    expect(unbalance(v)).toBeCloseTo(0.2);
  });
  it('1선 지락: I_b = I_c = 0, V_a = 0, I_g = 3E / (Z0+Z1+Z2)', () => {
    const z = [complex(0, 0.5), complex(0, 2), complex(0, 1.5)] as const;
    const { i0, ig } = groundFault(6000, ...z);
    expect(magnitude(i0)).toBeCloseTo(1500);
    expect(magnitude(ig)).toBeCloseTo(4500);
    expect(angleDeg(ig)).toBeCloseTo(-90);
    const i = join([i0, i0, i0]);
    same(i[0], ig); same(i[1], O); same(i[2], O);
    const v = z.map((zk, k) => subC(k === 1 ? complex(6000) : O, mulC(zk, i0))) as [Complex, Complex, Complex];
    same(sum(...parts(v, 0)), O);
  });
  it('대칭분으로 적은 전력은 세 상의 전력의 합과 같다', () => {
    const v = VOLTS.skew;
    const i = [fromPolar(7, -20), fromPolar(3, 200), fromPolar(5, 77)] as const;
    const direct = sum(...v.map((x, k) => complexPower(x, i[k])));
    const [vs, is] = [split(v), split(i)];
    const t = sum(...vs.map((x, k) => complexPower(x, is[k])));
    same(direct, complex(3 * t.re, 3 * t.im));
  });
  it('예제 4의 값', () => {
    const t = sum(complexPower(E1, fromPolar(10, -60)), complexPower(complex(10), fromPolar(5, -60)));
    expect(3 * t.re).toBeCloseTo(1575);
    expect(3 * t.im).toBeCloseTo(2727.98, 1);
  });
});

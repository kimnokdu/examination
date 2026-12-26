import { describe, expect, it } from 'vitest';
import { abs, arg, sub, type C } from '../../mc/4/connection.math';
import { add, conj, mul, polar } from './three-phase.math';
import { A, A2, CASES, VOLTS, groundFault, join, parts, split, unbalance } from './sequence.math';

const same = (x: C, y: C) => expect(abs(sub(x, y))).toBeCloseTo(0);

describe('대칭좌표법', () => {
  it('a 연산자', () => {
    same(mul(A, A), A2);
    same(mul(A2, A), [1, 0]);
    same(add([1, 0], A, A2), [0, 0]);
    same(A2, [-0.5, -Math.sqrt(3) / 2]);
  });
  it('나누었다 더하면 처음 값이 된다', () => {
    for (const { value } of CASES) join(split(VOLTS[value])).forEach((z, k) => same(z, VOLTS[value][k]));
  });
  it('평형은 정상분만, b와 c를 바꾸면 역상분만', () => {
    const [e0, e1, e2] = split(VOLTS.even);
    same(e0, [0, 0]); same(e1, [100, 0]); same(e2, [0, 0]);
    same(split(VOLTS.swap)[2], [100, 0]);
    same(split(VOLTS.swap)[1], [0, 0]);
  });
  it('a상이 0이면 크기는 33.3, 66.7, 33.3', () => {
    const [v0, v1, v2] = split(VOLTS.lost);
    expect(abs(v0)).toBeCloseTo(100 / 3);
    expect(abs(v1)).toBeCloseTo(200 / 3);
    expect(abs(v2)).toBeCloseTo(100 / 3);
    expect(unbalance(VOLTS.lost)).toBeCloseTo(0.5);
  });
  it('예제 2: 불평형률 20%', () => {
    const v = [polar(60, 0), polar(120, -120), polar(120, 120)] as const;
    const [v0, v1, v2] = split(v);
    same(v0, [-20, 0]); same(v1, [100, 0]); same(v2, [-20, 0]);
    expect(unbalance(v)).toBeCloseTo(0.2);
  });
  it('1선 지락: I_b = I_c = 0, V_a = 0, I_g = 3E / (Z0+Z1+Z2)', () => {
    const [z0, z1, z2]: C[] = [[0, 0.5], [0, 2], [0, 1.5]];
    const { i0, ig } = groundFault(6000, z0, z1, z2);
    expect(abs(i0)).toBeCloseTo(1500);
    expect(abs(ig)).toBeCloseTo(4500);
    expect(arg(ig)).toBeCloseTo(-90);
    const i = join([i0, i0, i0]);
    same(i[0], ig); same(i[1], [0, 0]); same(i[2], [0, 0]);
    const v: C[] = [z0, z1, z2].map((z, k) => sub(k === 1 ? [6000, 0] : [0, 0], mul(z, i0)));
    same(parts(v as unknown as [C, C, C], 0).reduce<C>((s, x) => add(s, x), [0, 0]), [0, 0]);
  });
  it('대칭분으로 적은 전력은 세 상의 전력의 합과 같다', () => {
    const v = VOLTS.skew;
    const i = [polar(7, -20), polar(3, 200), polar(5, 77)] as const;
    const direct = add(...v.map((x, k) => mul(x, conj(i[k]))));
    const [vs, is] = [split(v), split(i)];
    const t = add(...vs.map((x, k) => mul(x, conj(is[k]))));
    same(direct, [3 * t[0], 3 * t[1]]);
  });
  it('예제 4의 값', () => {
    const t = add(mul([100, 0], conj(polar(10, -60))), mul([10, 0], conj(polar(5, -60))));
    expect(3 * t[0]).toBeCloseTo(1575);
    expect(3 * t[1]).toBeCloseTo(2727.98, 1);
  });
});

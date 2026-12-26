import { describe, expect, it } from 'vitest';
import { addC, complex, mulC, type Complex } from '../../cc/1/complex.math';
import { cascade, determinant, distributed, lineCurrent, noLoad, PER_KM, piCircuit, series, tCircuit, totals, twin, type Abcd } from './two-port.math';

const near = (a: Complex, b: Complex, d = 9) => { expect(a.re).toBeCloseTo(b.re, d); expect(a.im).toBeCloseTo(b.im, d); };
const Z = complex(20, 100);
const Y = complex(0, 0.001);

/** 회로를 소자 하나씩 이어 붙인 것: 직렬 Z 와 병렬 Y */
const shunt = (y: Complex): Abcd => ({ A: complex(1), B: complex(0), C: y, D: complex(1) });
const half = (z: Complex) => complex(z.re / 2, z.im / 2);

describe('T회로와 π회로', () => {
  it('소자를 차례로 곱한 것과 같다', () => {
    const t = cascade(cascade(series(half(Z)), shunt(Y)), series(half(Z)));
    const pi = cascade(cascade(shunt(half(Y)), series(Z)), shunt(half(Y)));
    for (const k of ['A', 'B', 'C', 'D'] as const) {
      near(tCircuit(Z, Y)[k], t[k]);
      near(piCircuit(Z, Y)[k], pi[k]);
    }
  });
  it('AD − BC = 1', () => {
    for (const m of [tCircuit(Z, Y), piCircuit(Z, Y), distributed(Z, Y), twin(piCircuit(Z, Y)), cascade(piCircuit(Z, Y), series(complex(0, 40)))]) near(determinant(m), complex(1));
  });
  it('본문의 예: Z = j100, Y = j0.001', () => {
    const m = piCircuit(complex(0, 100), complex(0, 0.001));
    near(m.A, complex(0.95));
    near(m.C, complex(0, 0.000975));
    near(tCircuit(complex(0, 100), complex(0, 0.001)).B, complex(0, 97.5));
    const n = noLoad(m, complex(152000 / Math.sqrt(3)));
    expect((n.Er.re * Math.sqrt(3)) / 1000).toBeCloseTo(160, 6);
    expect(Math.hypot(n.Is.re, n.Is.im)).toBeCloseTo(90.07, 2);
  });
  it('고른 선로의 B 는 T 와 π 사이, ZY 의 일차항은 1/6', () => {
    const { Z: z, Y: y } = totals(200);
    const [t, p, e] = [tCircuit(z, y).B.im, piCircuit(z, y).B.im, distributed(z, y).B.im];
    expect(e).toBeGreaterThan(t);
    expect(e).toBeLessThan(p);
    expect((p - e) / (p - t)).toBeCloseTo(4 / 6, 2);
  });
  it('길이 200 km 에서 어림의 오차는 1 % 안쪽, 400 km 에서는 더 크다', () => {
    const err = (l: number) => {
      const { Z: z, Y: y } = totals(l);
      const e = distributed(z, y);
      return Math.max(...[tCircuit(z, y), piCircuit(z, y)].flatMap((m) => [Math.abs(m.A.re / e.A.re - 1), Math.abs(m.B.im / e.B.im - 1), Math.abs(m.C.im / e.C.im - 1)]));
    };
    expect(err(100)).toBeLessThan(0.0035);
    expect(err(200)).toBeLessThan(0.012);
    expect(err(400)).toBeGreaterThan(0.03);
  });
  it('그림에 적은 1 km의 값으로 셈해도 표의 Z, Y 와 같다', () => {
    for (let l = 50; l <= 400; l += 10) {
      const { Z: z, Y: y } = totals(l);
      expect((Number(PER_KM.x) * l).toFixed(1)).toBe(z.im.toFixed(1));
      expect(((Number(PER_KM.b) * l) / 1000).toFixed(4)).toBe((y.im * 1000).toFixed(4));
    }
  });
  it('2회선은 같은 선로 둘의 병렬: B 는 절반, C 는 두 배', () => {
    const m = piCircuit(Z, Y);
    const two = piCircuit(half(Z), addC(Y, Y));
    for (const k of ['A', 'B', 'C', 'D'] as const) near(twin(m)[k], two[k]);
  });
  it('변압기를 수전단에 이으면 B = AZ + B', () => {
    const m = piCircuit(Z, Y);
    const zt = complex(0, 40);
    near(cascade(m, series(zt)).B, addC(mulC(m.A, zt), m.B));
    near(cascade(series(zt), m).A, addC(m.A, mulC(m.C, zt)));
  });
});

describe('무부하 충전전류의 몫', () => {
  it('송전단에서 1 로 시작해 수전단에서 0', () => {
    expect(lineCurrent('real', 0)).toBeCloseTo(1, 9);
    expect(lineCurrent('real', 0.999)).toBe(0);
    expect(lineCurrent('t', 0.25)).toBe(1);
    expect(lineCurrent('t', 0.75)).toBe(0);
    expect(lineCurrent('pi', 0.25)).toBe(0.5);
    expect(lineCurrent('pi', 0.75)).toBe(0.5);
  });
});

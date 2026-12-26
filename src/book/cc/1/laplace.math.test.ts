import { describe, expect, it } from 'vitest';
import { areaUpTo, FINALS, poles, transform, usable, value, type Base, type FinalCase, type Signal } from './laplace.math';

describe('변환 짝', () => {
  it('식으로 낸 F(s) 가 수치 적분과 같다', () => {
    for (const base of ['step', 'ramp', 'sin', 'cos'] as Base[]) {
      for (const a of [0, 0.5, 2]) {
        for (const w of [1, 4]) {
          const sig: Signal = { base, a, w };
          for (const s of [1, 2.5]) expect(areaUpTo((t) => value(sig, t), s, 40, 8000)).toBeCloseTo(transform(sig, s), 6);
        }
      }
    }
  });
  it('극점에서 분모가 0이 된다. 감쇠를 주면 왼쪽으로 a 만큼 옮겨 간다', () => {
    expect(poles({ base: 'step', a: 0, w: 1 })).toEqual([{ re: 0, im: 0, order: 1 }]);
    expect(poles({ base: 'ramp', a: 2, w: 1 })).toEqual([{ re: -2, im: 0, order: 2 }]);
    expect(poles({ base: 'sin', a: 1, w: 3 }).map((p) => [p.re, p.im])).toEqual([[-1, 3], [-1, -3]]);
  });
  it('계단의 넓이는 (1 − e^{−sT}) / s 로 쌓인다', () => {
    expect(areaUpTo(() => 1, 0.5, 10)).toBeCloseTo((1 - Math.exp(-5)) / 0.5, 8);
  });
});

describe('최종값 정리의 보기', () => {
  it('시간함수를 적분하면 적은 F(s) 가 된다', () => {
    for (const c of Object.values(FINALS)) for (const s of [2, 3]) expect(areaUpTo(c.f, s, 40, 8000)).toBeCloseTo(c.F(s), 5);
  });
  it('limit 은 s 를 0으로 보낸 sF(s) 다', () => {
    for (const c of Object.values(FINALS)) expect(1e-7 * c.F(1e-7)).toBeCloseTo(c.limit, 5);
  });
  it('쓸 수 있는 보기만 실제 끝값과 같다', () => {
    for (const [name, c] of Object.entries(FINALS) as [FinalCase, (typeof FINALS)[FinalCase]][]) {
      expect(usable(c), name).toBe(name === 'settle' || name === 'ring');
      if (usable(c)) expect(c.f(30)).toBeCloseTo(c.limit, 8);
    }
    expect(Math.abs(FINALS.grow.f(10))).toBeGreaterThan(1000);
    expect(FINALS.swing.f(Math.PI / 6)).toBeCloseTo(1);
    expect(FINALS.swing.f(Math.PI / 2)).toBeCloseTo(-1);
  });
});

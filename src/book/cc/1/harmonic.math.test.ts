import { it, expect } from 'vitest';
import { original, partial, terms, compared, orderZ, term } from './harmonic.math';
it('구형파의 홀수항과 도약점', () => {
  expect(terms(0)).toBe(1);
  expect(terms(1)).toBe(10);
  expect(partial(0.25, 2)).toBeCloseTo(8 / (3 * Math.PI));
  expect(partial(0.5, 10)).toBeCloseTo(0);
  expect(partial(0.75, 10)).toBeCloseTo(-partial(0.25, 10));
});
it('반파 정류파를 뒤집어 비교한다', () => {
  expect(compared(0.75, '짝함수')).toBeCloseTo(1);
  expect(compared(0.75, '홀함수')).toBeCloseTo(-1);
  expect(compared(0.75, '반파 대칭')).toBeCloseTo(-1);
});
it('마지막에 더한 항을 빼면 그 앞까지의 합이다', () => {
  for (const x of [0.1, 0.25, 0.6]) expect(partial(x, 4) - term(x, 7)).toBeCloseTo(partial(x, 3));
});
it('리액턴스 크기의 곱은 일정하고 제3차에서만 직렬공진한다', () => {
  for (const n of [1, 2, 3, 4, 5]) {
    const o = orderZ(n);
    expect(o.xl * o.xc).toBeCloseTo(9);
    expect(o.z).toBeCloseTo(Math.hypot(2, n - 9 / n));
    if (n === 3) expect(o.z).toBeCloseTo(2);
    else expect(o.z).toBeGreaterThan(2.5);
  }
});
it('각 파형에서 좌우 대칭과 반파 대칭을 따로 판정한다', () => {
  for (const [wave, expected] of [
    ['사인', [false, true, true]],
    ['코사인', [true, false, true]],
    ['사인+2차', [false, true, false]],
    ['반파 정류', [false, false, false]],
  ] as const) {
    const result = ['짝함수', '홀함수', '반파 대칭'].map((mode) =>
      [-0.375, -0.125, 0.125, 0.375].every((x) => Math.abs(original(x, wave) - compared(x, mode, wave)) < 1e-10),
    );
    expect(result).toEqual(expected);
  }
});

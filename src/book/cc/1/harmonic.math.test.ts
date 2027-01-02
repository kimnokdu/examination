import { it, expect } from 'vitest';
import { original, partial, terms, compared, reactances } from './harmonic.math';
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
it('리액턴스 크기의 곱은 일정하다', () => {
  expect(reactances(1)).toEqual([3, 3]);
  expect(reactances(3)).toEqual([9, 1]);
  expect(reactances(5)[1]).toBeCloseTo(0.6);
});
it('각 파형에서 좌우 대칭과 반파 대칭을 따로 판정한다', () => {
  for (const [wave, expected] of [
    ['사인', [false, true, true]],
    ['코사인', [true, false, true]],
    ['반파', [false, false, false]],
  ] as const) {
    const result = ['짝함수', '홀함수', '반파 대칭'].map((mode) =>
      [-0.375, -0.125, 0.125, 0.375].every((x) => Math.abs(original(x, wave) - compared(x, mode, wave)) < 1e-10),
    );
    expect(result).toEqual(expected);
  }
});

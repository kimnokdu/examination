import { expect, it } from 'vitest';
import { fieldAt, zeroPoint } from './field-zero.math';

const sum = ([a, b]: readonly number[]) => a + b;

it('1 nC 에서 1 m 떨어진 곳의 전계는 9 V/m 이고 전하에서 멀어지는 쪽이다', () => {
  expect(fieldAt(1, 0, 2, 1)[0]).toBeCloseTo(9);
  expect(fieldAt(1, 0, 2, -1)[0]).toBeCloseTo(-9);
  expect(fieldAt(0, -1, 2, 1)[1]).toBeCloseTo(9);
});
it('구한 자리에서 두 전계의 합이 0 이다', () => {
  for (const [q1, q2] of [[4, 1], [4, -1], [1, 1], [9, -4]]) expect(sum(fieldAt(q1, q2, 2, zeroPoint(q1, q2, 2)))).toBeCloseTo(0);
});
it('부호가 같으면 두 전하 사이, 다르면 작은 전하의 바깥이다', () => {
  expect(zeroPoint(4, 1, 2)).toBeCloseTo(4 / 3);
  expect(zeroPoint(4, -1, 2)).toBeCloseTo(4);
});

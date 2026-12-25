import { expect, it } from 'vitest';
import { fieldAt, hint, readout, snap, zeroPoint } from './field-zero.math';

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

const PAIRS = [[4, 1], [4, -1], [1, 1]];
/** 막대가 설 수 있는 모든 자리: 눈금과 0점 */
const stops = (q1: number, q2: number) => [...Array.from({ length: 641 }, (_, i) => (i - 100) / 100), zeroPoint(q1, q2, 2)];

it('글이 0이라고 하는 자리에서만 화면의 합이 0 이다', () => {
  for (const [q1, q2] of PAIRS) for (const x of stops(q1, q2)) {
    const r = readout(q1, q2, 2, x);
    expect(r.sum === 0, `${q1},${q2} x=${x}`).toBe(r.found);
    if (r.found) expect(Math.round(r.e1 * 100) + Math.round(r.e2 * 100)).toBe(0);
  }
});
it('전하가 놓인 자리에서는 그 전하의 전계와 합이 수가 아니다(0 으로 적지 않는다)', () => {
  for (const [q1, q2] of PAIRS) {
    expect(readout(q1, q2, 2, 0).e1).toBeNaN();
    expect(readout(q1, q2, 2, 2).e2).toBeNaN();
    for (const c of [0, 2]) expect(readout(q1, q2, 2, c).sum).toBeNaN();
    for (const x of stops(q1, q2)) { const r = readout(q1, q2, 2, x); expect(r.e1).not.toBe(0); expect(r.e2).not.toBe(0); }
  }
});
it('0점 가까이에서는 붙고, 0점에서는 벗어날 수 있다', () => {
  const zero = zeroPoint(4, 1, 2);
  expect(snap(1.35, 1.5, zero)).toBe(zero);
  expect(snap(1.34, zero, zero)).toBe(1.34);
  expect(snap(1.32, zero, zero)).toBe(1.32);
  expect(snap(1.36, zero, zero)).toBe(zero); // 끌다가 조금 흔들린 것
});

it('가까워져야 한다, 멀어져야 한다는 글은 0점 쪽을 가리킨다', () => {
  for (const [q1, q2] of PAIRS) for (const x of stops(q1, q2)) {
    // 전하 가까이(0.3 m 안)에서는 그림이 다른 글을 보인다
    if (readout(q1, q2, 2, x).found || Math.abs(x) < 0.3 || Math.abs(x - 2) < 0.3) continue;
    const zero = zeroPoint(q1, q2, 2), say = hint(q1, q2, 2, x), at = `${q1},${q2} x=${x}`;
    const away = Math.abs(zero - 2) - Math.abs(x - 2); // + 면 작은 전하(x = 2)에서 더 멀어져야 한다
    if (say === 'farther') { expect(x > 2, at).toBe(true); expect(away, at).toBeGreaterThan(0); }
    if (say === 'closer') { expect(x > 2, at).toBe(true); expect(away, at).toBeLessThan(0); }
    if (say === 'none') expect((x - 1) * (zero - 1), at).toBeLessThan(0);
    if (say === 'aligned') { const [a, b] = fieldAt(q1, q2, 2, x); expect(a * b, at).toBeGreaterThan(0); }
    if (say === 'opposed') { const [a, b] = fieldAt(q1, q2, 2, x); expect(a * b, at).toBeLessThan(0); }
  }
});

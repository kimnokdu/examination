import { expect, it } from 'vitest';
import { climbed, lift, linesOn, TURN } from './potential-hill.scene';
import { LAYOUTS, potential } from './potential.math';
import { along, WAYS } from './work-path.math';

const { one, opposite, same } = LAYOUTS;

it('높이는 전위에 비례한다', () => {
  const up = lift(one, [1, 0]).y;
  expect(up / lift(one, [3, 0]).y).toBeCloseTo(3);
  expect(lift(opposite, [0, 2]).y).toBeCloseTo(0);
  expect(lift(same, [0, 0]).y / up).toBeCloseTo(10 / 9);
});
it('세 길은 모두 3 V 에서 떠나 9 V 에 닿는다', () => {
  for (const name of ['bent', 'straight', 'far'] as const) {
    const v = (t: number) => potential(one, ...(along(WAYS[name], climbed(t)).at as [number, number]));
    expect(v(0), name).toBeCloseTo(3);
    expect(v(TURN * 0.95), name).toBeCloseTo(9);
  }
});
it('구슬은 비탈을 내려가기만 한다', () => {
  for (const list of [one, opposite, same]) for (const l of linesOn(list)) {
    const v = l.map((s) => potential(list, ...s));
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThan(v[i - 1]);
  }
});

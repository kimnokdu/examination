import { expect, it } from 'vitest';
import { equivalent, controlled, loop, reference } from './charge.math';

it('전위 높이와 6초 동안 지난 전하', () => {
  for (const e of [3, 6, 9, 12]) {
    const { top, current, at } = loop(e, 1);
    expect((236 - top) / 8).toBe(3 * current);
    expect(at / 20).toBe(2 * e);
  }
});

it('기준을 바꾸어도 흡수 전력은 같다', () => {
  for (const v of [true, false]) for (const i of [true, false]) {
    const r = reference(v, i);
    expect(r.power).toBe(12);
    expect(r.v / r.i).toBe(v === i ? 3 : -3);
  }
});

it('전압 제어와 전류 제어의 두 출력', () => {
  for (const x of [0, 1, 4]) {
    expect([false, true].flatMap(a => [false, true].map(b => controlled(a,b,x).output)))
      .toEqual([2*x, x/2, 4*x, 3*x]);
  }
});

it('부하를 바꾸어도 두 모형의 단자 전압과 전류가 같다', () => {
  for (const load of [1.5, 3, 6, 15]) {
    const {i,v,leak,drop} = equivalent(load);
    expect(v + 3*i).toBe(18);
    expect(v + drop).toBe(18);
    expect(v/3).toBe(leak);
    expect(i + leak).toBe(6);
  }
});

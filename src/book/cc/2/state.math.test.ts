import { expect, it } from 'vitest';
import { motion, split } from './state.math';

it('두 상태의 미분과 초기 조건', () => {
  for (const v of [-1, 0, 1]) {
    expect(motion(0,v)).toEqual([1,v]);
    for (let t=0; t<8; t+=.1) {
      const [x,u] = motion(t,v);
      const [y,w] = motion(t+.000001,v);
      expect((y-x)*1e6).toBeCloseTo(u,4);
      expect((w-u)*1e6).toBeCloseTo(-x-u/2,4);
    }
  }
});
it('평형에서 출발하면 합은 일정하다', () => {
  expect(split(2,1)[2]).toBe(1);
  expect(split(0,2)).toEqual([2,0,2]);
  expect(split(40,2)[2]).toBeCloseTo(1);
});

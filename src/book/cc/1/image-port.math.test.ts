import { it, expect } from 'vitest';
import { termination, reactance, balanced } from './image-port.math';

it('영상은 양 끝을 서로 바꾸고 반복은 그대로 돌아온다', () => {
  const left = termination('image'),
    right = termination('back'),
    same = termination('repeat');
  expect(left.input).toBeCloseTo(right.load);
  expect(right.input).toBeCloseTo(left.load);
  expect(same.input).toBeCloseTo(same.load);
});
it('극점 사이에서 증가하고 직렬의 영점이 병렬의 극점이다', () => {
  expect(reactance(1, true)).toBe(0);
  expect(reactance(1, false)).toBe(Infinity);
  for (const mode of [true, false])
    for (let i = 0; i < 300; i++) {
      if (!mode && i === 100) continue;
      expect(reactance((i + 1) / 100, mode)).toBeGreaterThan(reactance(i / 100, mode));
    }
});
it('두 리액턴스의 곱과 합성 저항이 일정하다', () => {
  for (let w = 20; w <= 500; w += 10) {
    const { xl, xc, z } = balanced(w);
    expect(xl * xc).toBeCloseTo(-100);
    expect(z.re).toBeCloseTo(10);
    expect(z.im).toBeCloseTo(0);
  }
});

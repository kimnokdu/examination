import { expect, it } from 'vitest';
import { chain, sumKind } from './chain.math';

it('출력에서 거슬러 저항의 전압 강하를 더한다', () => {
  for (let r = 1; r <= 8; r++)
    for (const first of [true, false])
      for (const t of [0, 0.25, 0.5, 0.8]) {
        const { a, b, c, d, v, input } = chain(r, first, t);
        expect(a * d - b * c).toBe(1);
        expect(input).toBeCloseTo(v + r * (first ? v / 2 : v / 4));
        expect(c * v + (d * v) / 4).toBeCloseTo(v / 4 + (first ? v : input) / 4);
      }
  expect([true, false].flatMap((l) => [true, false].map((r) => sumKind(l, r)))).toEqual(['Z', 'h', 'g', 'Y']);
});

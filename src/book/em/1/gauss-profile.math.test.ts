import { expect, it } from 'vitest';
import { field } from './gauss-profile.math';

it('도체구: 안은 0, 겉면에서 뛰고, 밖은 거리의 제곱에 반비례', () => {
  expect(field('metal', 0.99)).toBe(0);
  expect(field('metal', 1)).toBe(1);
  expect(field('metal', 2)).toBeCloseTo(1 / 4);
});
it('속이 고른 구와 원통: 안은 거리에 비례하고 겉면에서 이어진다', () => {
  for (const b of ['ball', 'rod'] as const) {
    expect(field(b, 0)).toBe(0);
    expect(field(b, 0.5)).toBeCloseTo(0.5);
    expect(field(b, 0.999999)).toBeCloseTo(1, 4);
    expect(field(b, 1)).toBe(1);
  }
  expect(field('ball', 3)).toBeCloseTo(1 / 9);
  expect(field('rod', 3)).toBeCloseTo(1 / 3);
});

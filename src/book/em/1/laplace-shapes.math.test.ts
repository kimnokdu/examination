import { expect, it } from 'vitest';
import { field, SHAPES, volt } from './laplace-shapes.math';

it('양 끝은 경계조건, 전계는 전위의 기울기', () => {
  for (const s of SHAPES) for (const k of [1.2, 3, 8]) {
    expect(volt(s, 0, k)).toBeCloseTo(1, 12);
    expect(volt(s, 1, k)).toBeCloseTo(0, 12);
    for (const u of [0.1, 0.5, 0.9]) expect(-(volt(s, u + 1e-6, k) - volt(s, u - 1e-6, k)) / 2e-6).toBeCloseTo(field(s, u, k), 4);
  }
});
it('가우스의 정리: 원통은 rE, 구는 r²E 가 일정', () => {
  const k = 4;
  for (const u of [0.3, 1]) {
    const r = 1 + u * (k - 1);
    expect(r * field('rod', u, k)).toBeCloseTo(field('rod', 0, k), 9);
    expect(r * r * field('ball', u, k)).toBeCloseTo(field('ball', 0, k), 9);
  }
});
it('b 가 a 에 가까우면 평행판, 커지면 안쪽 전계는 구가 가장 세다', () => {
  for (const s of SHAPES) expect(field(s, 0.5, 1.001)).toBeCloseTo(1, 3);
  expect(field('ball', 0, 8)).toBeGreaterThan(field('rod', 0, 8));
  expect(field('rod', 0, 8)).toBeGreaterThan(1);
});

import { it, expect } from 'vitest';
import { span, displacement } from './span.math';
it('경간 제곱과 장력의 역수, 길이와 끝 힘', () => {
  expect(span(200, 15000).D).toBe(4);
  expect(span(100, 30000).D).toBe(0.5);
  expect(span(200, 15000).extra).toBeCloseTo(0.21333);
  expect(span(200, 4000, 30).pull).toBe(5000);
  for (const n of [1, 13]) {
    expect(displacement(1, n)).toBeCloseTo(0);
    expect(Math.abs(displacement(0.5, n))).toBe(1);
  }
});

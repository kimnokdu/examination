import { describe, expect, it } from 'vitest';
import { gradient, heightStep } from './slope.math';

describe('전차선의 기울기', () => {
  it('속도 구간의 상한은 이하이다', () => {
    expect([70, 71, 120, 121, 150, 151, 200, 201, 250, 251, 300, 350].map(gradient)).toEqual([10, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0]);
    expect(gradient(360)).toBeUndefined();
  });
  it('높이 차는 천분율 × 거리', () => {
    expect(heightStep(2, 50)).toBe(100);
    expect(heightStep(0, 60)).toBe(0);
  });
});

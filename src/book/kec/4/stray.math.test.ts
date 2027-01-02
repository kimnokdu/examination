import { describe, expect, it } from 'vitest';
import { ironLoss, LEAK, RAIL, TRAIN } from './stray.math';

describe('누설전류와 전기부식', () => {
  it('레일의 전류와 새는 전류의 합은 열차의 전류다', () => {
    expect(RAIL + LEAK).toBe(TRAIN);
  });
  it('1 A 가 1년 흐르면 철은 약 9.1 kg 녹는다', () => {
    expect(ironLoss(1, 1)).toBeCloseTo(9.13, 2);
    expect(ironLoss(2, 3)).toBeCloseTo(ironLoss(1, 1) * 6);
  });
});

import { describe, expect, it } from 'vitest';
import { fenceOk, fenceSum, fuseCurrents, minDistance } from './equipment.math';

describe('울타리의 합계(표 341.4-1)', () => {
  it('경계는 이하, 초과를 그대로 따른다', () => {
    expect([fenceSum(22.9), fenceSum(35), fenceSum(35.1), fenceSum(160), fenceSum(160.1), fenceSum(345)]).toEqual([5, 5, 6, 6, 6.12, 8.28]);
  });
  it('높이를 빼면 남는 거리', () => {
    expect([minDistance(154, 2), minDistance(345, 2), minDistance(345, 2.5)]).toEqual([4, 6.28, 5.78]);
    expect([fenceOk(154, 2, 4), fenceOk(154, 2, 3.9), fenceOk(345, 2.5, 5.8), fenceOk(345, 2.5, 5.7)]).toEqual([true, false, true, false]);
  });
});

it('고압 퓨즈의 전류', () => {
  expect(fuseCurrents('packed', 40)).toEqual({ hold: 52, blow: 80 });
  expect(fuseCurrents('open', 40)).toEqual({ hold: 50, blow: 80 });
});

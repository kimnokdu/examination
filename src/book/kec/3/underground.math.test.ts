import { describe, expect, it } from 'vitest';
import { buryDepth, joint, needsGuard } from './underground.math';

describe('지중전선로', () => {
  it('중량물의 압력을 받을 우려에 따라 1.0 m, 0.6 m', () => {
    expect([buryDepth(true), buryDepth(false)]).toEqual([1, 0.6]);
  });
  it('간격은 이하에서 격벽이나 관이 필요하다', () => {
    expect([needsGuard('weakLow', 0.3), needsGuard('weakLow', 0.35)]).toEqual([true, false]);
    expect([needsGuard('weakExtra', 0.6), needsGuard('weakExtra', 0.65)]).toEqual([true, false]);
    expect([needsGuard('fluid', 1), needsGuard('fluid', 1.05)]).toEqual([true, false]);
    expect([needsGuard('pipe', 0.3), needsGuard('pipe', 0.35)]).toEqual([true, false]);
  });
  it('수상전선로의 접속점', () => {
    expect([joint('low', 'land'), joint('low', 'landRoad'), joint('low', 'water')]).toEqual([4, 5, 4]);
    expect([joint('high', 'land'), joint('high', 'landRoad'), joint('high', 'water')]).toEqual([5, 5, 5]);
  });
});

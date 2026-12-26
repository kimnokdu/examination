import { describe, expect, it } from 'vitest';
import { apartOk, baseMin, movableMin, neutralMin, peByHeat, peRange, peTable } from './earthing.math';

describe('접지도체와 보호도체', () => {
  it('접지도체의 최소 단면적', () => {
    expect([baseMin(false, false, 'cu'), baseMin(true, false, 'cu'), baseMin(false, true, 'cu'), baseMin(false, false, 'fe')]).toEqual([6, 16, 16, 50]);
    expect([neutralMin('normal'), neutralMin('upTo7'), neutralMin('multi25')]).toEqual([16, 6, 6]);
    expect([movableMin('cord'), movableMin('flex'), movableMin('high')]).toEqual([0.75, 1.5, 10]);
  });
  it('표 142.3-1 의 경계: 16 이하, 35 이하', () => {
    expect([peRange(16), peRange(17), peRange(35), peRange(36)]).toEqual(['le16', 'le35', 'le35', 'gt35']);
    expect([peTable(10), peTable(16), peTable(25), peTable(35), peTable(50)]).toEqual([10, 16, 16, 16, 25]);
    expect(peTable(50, 2)).toBe(50);
  });
  it('계산식은 5초 이하에서만 쓴다', () => {
    expect(peByHeat(10000, 1, 143)).toBeCloseTo(69.93, 2);
    expect(peByHeat(10000, 5, 143)).not.toBeNull();
    expect(peByHeat(10000, 5.1, 143)).toBeNull();
  });
  it('철주에서 1 m, 밑면에서 0.3 m 더 깊으면 예외', () => {
    expect(apartOk(1, 0.75, 1.5)).toBe(true);
    expect(apartOk(0.9, 0.75, 1.5)).toBe(false);
    expect(apartOk(0, 1.8, 1.5)).toBe(true);
    expect(apartOk(0, 1.7, 1.5)).toBe(false);
  });
});

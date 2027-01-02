import { describe, expect, it } from 'vitest';
import { fenceRange, needsArc, needsFireGear, STOPS, stringVoltage, valveLimits } from './gen.math';

describe('태양광, 풍력, 연료전지', () => {
  it('750 V 초과 1,500 V 이하', () => {
    expect([fenceRange(750), fenceRange(751), fenceRange(1500), fenceRange(1501)]).toEqual(['below', 'in', 'in', 'above']);
    expect(stringVoltage(45, 20)).toBe(900);
    expect([needsArc(1000), needsArc(1001)]).toEqual([false, true]);
  });
  it('표 532.5-1 의 조건', () => {
    const need = (kw: number, plant: number, town: boolean) => STOPS.map((s) => s.need({ kw, plant, town }));
    expect(need(100, 99, false)).toEqual([true, true, false, false, false]);
    expect(need(100, 100, true)).toEqual([true, true, true, true, true]);
    expect(need(500, 99, false)[2]).toBe(true);
    expect(need(499, 99, false)[2]).toBe(false);
    expect(need(10, 99, true)[3]).toBe(true);
    expect(need(5, 99, true)[3]).toBe(false);
    expect([needsFireGear(499), needsFireGear(500)]).toEqual([false, true]);
  });
  it('안전밸브의 분출압력', () => {
    expect(valveLimits(1, 1)).toEqual([1]);
    expect(valveLimits(1, 1, true)).toEqual([1.03]);
    expect(valveLimits(2, 2)).toEqual([2, 2.06]);
  });
});

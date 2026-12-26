import { describe, expect, it } from 'vitest';
import { droopOutput, fitting, generating, load, PUMP, pumpedDay, pumping, specificSpeed, speedOf, upperLevel } from './turbine.math';

describe('수차', () => {
  it('비속도: 낙차 81 m, 8,100 kW, 364.5 rpm 이면 135', () => {
    expect(specificSpeed(364.5, 8100, 81)).toBeCloseTo(135, 9);
    expect(speedOf(20)).toBe(360);
    expect(fitting(135, 81)).toEqual(['프란시스']);
    expect(fitting(20, 400)).toEqual(['펠턴']);
    expect(fitting(500, 20)).toEqual(['카플란']);
    expect(fitting(3000, 20)).toEqual([]);
  });
  it('속도조정률이 작을수록 같은 주파수 변화에 출력이 많이 바뀐다', () => {
    expect(droopOutput(60, 0.04)).toBe(50);
    expect(droopOutput(59.7, 0.04)).toBeCloseTo(62.5, 9);
    expect(droopOutput(59.7, 0.02)).toBeCloseTo(75, 9);
    expect(droopOutput(60.3, 0.04)).toBeCloseTo(37.5, 9);
  });
  it('양수: 만든 전력량은 쓴 것의 효율배이고, 올린 물을 하루에 다 쓴다', () => {
    const d = pumpedDay(0.75);
    expect(d.used).toBe(PUMP.power * 6);
    expect(d.made).toBeCloseTo(d.used * 0.75, 9);
    expect(upperLevel(0)).toBe(0);
    expect(upperLevel(6)).toBe(1);
    expect(upperLevel(14)).toBeCloseTo(0.5, 9);
    expect(upperLevel(24)).toBeCloseTo(0, 9);
    for (let h = 0; h < 24; h += 0.5) {
      expect(pumping(h) && generating(h)).toBe(false);
      // 깎는 전력이 부하보다 작고, 양수는 부하가 낮은 때에 한다
      if (pumping(h)) expect(load(h)).toBeLessThan(60);
      if (generating(h)) expect(load(h)).toBeGreaterThan(70);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { accelerate, brake, delta, load, plugCurrent, RANGE, RATED, startRatios, YDSIM } from './start-brake.math';

const at = (change: number, t: number) => accelerate(change)[Math.round(t / YDSIM.dt)];

describe('Y-Δ 기동', () => {
  it('Y 로 이은 동안 선전류는 같은 속도의 Δ 의 3분의 1이다', () => {
    const y = at(5, 2);
    expect(y.star).toBe(true);
    expect(y.I).toBeCloseTo(delta(y.n).I / 3, 12);
  });
  it('일찍 바꾸면 전류가 더 크게 튄다', () => {
    const jump = (c: number) => at(c, c).I;
    expect(jump(2)).toBeGreaterThan(0.9);
    expect(jump(6)).toBeLessThan(0.6);
    for (const c of [2, 4, 6]) expect(jump(c)).toBeGreaterThan(at(c, c - YDSIM.dt).I * 2);
  });
  it('Y 로 두면 Δ 보다 낮은 속도에서 멈추고 부하 토크와 맞선다', () => {
    const n = at(Infinity, 10).n;
    expect(delta(n).T / 3).toBeCloseTo(load(n), 2);
    expect(n).toBeLessThan(at(0, 10).n);
  });
});

describe('감압 기동의 비', () => {
  it('Y-Δ, 리액터, 기동보상기', () => {
    expect(startRatios('yd', 0.8).line).toBeCloseTo(1 / 3, 12);
    expect(startRatios('yd', 0.8).torque).toBeCloseTo(1 / 3, 12);
    expect(startRatios('reactor', 0.8)).toEqual({ voltage: 0.8, motor: 0.8, line: 0.8, torque: 0.8 * 0.8 });
    expect(startRatios('comp', 0.8).line).toBeCloseTo(0.64, 12);
    expect(startRatios('soft', 0.6)).toEqual(startRatios('reactor', 0.6));
  });
});

describe('제동', () => {
  it('세 제동의 토크는 돌던 방향과 반대다', () => {
    expect(brake('motor', 0.9).T).toBeGreaterThan(0);
    expect(brake('regen', 1.1).T).toBeLessThan(0);
    expect(brake('plug', 0.9).T).toBeLessThan(0);
    expect(brake('dc', 0.5).T).toBeLessThan(0);
    expect(brake('dc', 0).T).toBe(0);
  });
  it('역상제동: 2차 저항이 작은 농형은 전류가 기동전류보다 조금 크고 토크는 기동토크보다 작다', () => {
    expect(plugCurrent(0.96) / plugCurrent(0)).toBeCloseTo(1.03, 2);
    expect(-brake('plug', 0.96).T / RATED.T).toBeCloseTo(0.6, 1);
    for (let n = 0.1; n <= 1; n += 0.1) expect(-brake('plug', n).T).toBeLessThan(-brake('plug', n - 0.1).T);
    expect(-brake('plug', 0).T).toBeCloseTo(brake('motor', 0).T, 9);
  });
  it('막대의 끝에서도 전동은 자계보다 느리고 회생은 빠르다', () => {
    expect(brake('motor', RANGE.motor[1]).T).toBeGreaterThan(0);
    expect(brake('regen', RANGE.regen[0]).supply).toBeLessThan(0);
  });
  it('에너지가 보존된다: 2차의 열 = 전원에서 온 것 + 축에서 온 것', () => {
    for (const [mode, n] of [['motor', 0.5], ['regen', 1.2], ['plug', 0.7], ['dc', 0.4]] as const) {
      const b = brake(mode, n);
      expect(b.heat).toBeCloseTo(b.supply + b.shaft, 6);
      expect(b.heat).toBeGreaterThan(0);
    }
    expect(brake('regen', 1.2).supply).toBeLessThan(0);
    expect(brake('plug', 1).s).toBe(2);
  });
});

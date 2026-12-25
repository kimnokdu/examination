import { describe, expect, it } from 'vitest';
import { conductorForce } from './dc-emf.math';
import { barAngle, barCurrent, barForce, BARS, bench, benchNoLoad, currentFor, flux, netTorque, speed, speedRegulation, spinOf, torque, type Drive, type Kind } from './motor.math';

const base: Drive = { supply: 1, field: 1, commutator: true };
const KINDS: Kind[] = ['shunt', 'series', 'cumulative', 'differential'];

describe('도체가 받는 힘', () => {
  it('왼쪽(N극) 도체는 뒤로 전류가 흘러 아래로 밀린다: l × B 와 같은 쪽', () => {
    const k = [...Array(BARS).keys()].find((j) => Math.abs(barAngle(j) - 180) < 12)!;
    expect(barCurrent(k, 0, base)).toBe(-1);
    // 시계 반대 방향(+)의 힘은 왼쪽에서 아래쪽이다
    expect(barForce(k, 0, base)).toBeGreaterThan(0);
    expect(conductorForce(-1)[1]).toBeLessThan(0);
    expect(conductorForce(1)[1]).toBeGreaterThan(0);
  });
  it('전류나 자속 하나를 뒤집으면 반대로 돌고, 둘 다 뒤집으면 그대로다', () => {
    for (const supply of [1, -1] as const) for (const field of [1, -1] as const) {
      const d = { supply, field, commutator: true };
      expect(netTorque(0, d)).toBeCloseTo(spinOf(d), 9);
    }
    expect(spinOf({ supply: -1, field: -1 })).toBe(1);
  });
  it('정류자가 있으면 어느 각에서도 토크가 거의 같고, 없으면 반 바퀴 뒤 뒤집힌다', () => {
    for (let phi = 0; phi < 360; phi += 3) expect(netTorque(phi, base)).toBeGreaterThan(0.85);
    const off = { ...base, commutator: false };
    expect(netTorque(0, off)).toBeCloseTo(1, 9);
    expect(netTorque(180, off)).toBeCloseTo(-1, 9);
    expect(Math.abs(netTorque(90, off))).toBeLessThan(1e-9);
  });
});

describe('역기전력', () => {
  it('V = E + I_a R_a. 정지하면 440 A, 정격 1,050 rpm 에서 20 A, 무부하 1,100 rpm 에서 0', () => {
    for (let N = 0; N <= 1100; N += 50) { const b = bench(N); expect(b.E + b.Ia * 0.5).toBeCloseTo(220, 9); }
    expect(bench(0).Ia).toBe(440);
    expect(bench(1050).Ia).toBeCloseTo(20, 9);
    expect(benchNoLoad).toBeCloseTo(1100, 9);
    // 토크는 멈춘 때까지 Kφ I_a 로 이어진다: 전력에서 구한 값과 같다
    expect(bench(1050).T).toBeCloseTo((210 * 20) / ((2 * Math.PI * 1050) / 60), 9);
    expect(bench(0).T / bench(0).Ia).toBeCloseTo(bench(550).T / bench(550).Ia, 9);
  });
});

describe('특성곡선', () => {
  it('네 전동기는 정격점 (1, 1) 을 함께 지난다', () => {
    for (const k of KINDS) { expect(flux(k, 1)).toBeCloseTo(1, 12); expect(speed(k, 1)).toBeCloseTo(1, 12); expect(torque(k, 1)).toBeCloseTo(1, 12); }
  });
  it('직권은 T ∝ I², 분권은 T ∝ I', () => {
    expect(torque('series', 2)).toBeCloseTo(4, 12);
    expect(torque('shunt', 2)).toBeCloseTo(2, 12);
  });
  it('정격보다 큰 전류에서 토크는 직권 > 가동복권 > 분권 > 차동복권, 작은 전류에서는 거꾸로', () => {
    const order = (i: number) => [...KINDS].sort((a, b) => torque(b, i) - torque(a, i));
    expect(order(1.8)).toEqual(['series', 'cumulative', 'shunt', 'differential']);
    expect(order(0.5)).toEqual(['differential', 'shunt', 'cumulative', 'series']);
  });
  it('속도: 분권·가동·직권은 부하와 함께 내려가고 직권이 가장 크게 바뀐다. 차동은 오른다', () => {
    for (let i = 0.3; i < 1.95; i += 0.05) {
      for (const k of ['shunt', 'series', 'cumulative'] as const) expect(speed(k, i + 0.05)).toBeLessThan(speed(k, i));
      expect(speed('differential', i + 0.05)).toBeGreaterThan(speed('differential', i));
    }
    const fall = (k: Kind) => speed(k, 0.5) - speed(k, 1.5);
    expect(fall('series')).toBeGreaterThan(fall('cumulative'));
    expect(fall('cumulative')).toBeGreaterThan(fall('shunt'));
    expect(speed('series', 0.05)).toBeGreaterThan(20);
    expect(speed('cumulative', 0)).toBeLessThan(2);
  });
  it('속도변동률은 직권 > 가동복권 > 분권 > 차동복권. 본문의 값', () => {
    const rate = (k: Kind) => speedRegulation(speed(k, 0), speed(k, 1));
    expect(rate('series')).toBe(Infinity);
    expect(Math.round(rate('cumulative'))).toBe(85);
    expect(Math.round(rate('shunt'))).toBe(11);
    expect(Math.round(rate('differential'))).toBe(-7);
  });
  it('토크에서 전류로 돌아온다. 본문의 값', () => {
    for (const k of KINDS) expect(torque(k, currentFor(k, 1.3))).toBeCloseTo(1.3, 9);
    expect(speed('shunt', currentFor('shunt', 0.1))).toBeCloseTo(1.1, 9);
    expect(speed('series', currentFor('series', 0.1))).toBeCloseTo(3.4, 1);
    expect(speedRegulation(1050, 1000)).toBeCloseTo(5, 12);
  });
});

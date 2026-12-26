import { describe, expect, it } from 'vitest';
import { ISOBAR, SAT, STATE } from './steam.data';
import { CRITICAL, heatRange, isobarBetween, kwhKcal, satAt, saturated, snap, stateAt, type Pressure } from './steam.math';

describe('물과 증기의 값', () => {
  it('증기표의 알려진 값과 맞는다', () => {
    expect(STATE.p1.T).toBeCloseTo(32.87, 1);
    expect(STATE.p1.h).toBeCloseTo(137.8, 1);
    expect(STATE.p3.h).toBeCloseTo(3375.1, 0);
    expect(STATE.p3.s).toBeCloseTo(6.5995, 2);
    expect(saturated('10')!.f[2]).toBeCloseTo(311, 0);
    expect(saturated('10')!.g[0]).toBeCloseTo(2725.5, 0);
    expect(saturated('0.101')!.f[2]).toBeCloseTo(99.97, 1);
  });
  it('1 kWh 는 860 kcal 이다', () => expect(kwhKcal()).toBeCloseTo(860, 0));
  it('포화선은 임계점에서 만난다', () => {
    const end = SAT[SAT.length - 1];
    expect(end[0]).toBeCloseTo(CRITICAL.T, 2);
    expect(end[1]).toBe(end[2]);
    for (let i = 1; i < SAT.length; i++) {
      expect(SAT[i][1]).toBeGreaterThan(SAT[i - 1][1]);
      expect(SAT[i][2]).toBeLessThan(SAT[i - 1][2]);
    }
    expect(satAt(32.87).f).toBeCloseTo(0.476, 2);
  });
  it('등압선에서는 열을 줄수록 엔트로피가 늘고 온도는 내려가지 않는다', () => {
    for (const r of Object.values(ISOBAR)) for (let i = 1; i < r.length; i++) {
      expect(r[i][0]).toBeGreaterThan(r[i - 1][0]);
      expect(r[i][1]).toBeGreaterThan(r[i - 1][1]);
      expect(r[i][2]).toBeGreaterThanOrEqual(r[i - 1][2]);
    }
  });
  it('상태의 이름', () => {
    const sat = saturated('10')!;
    expect(stateAt('10', sat.f[0]).phase).toBe('satWater');
    expect(stateAt('10', sat.g[0]).phase).toBe('satSteam');
    const mid = stateAt('10', (sat.f[0] + sat.g[0]) / 2);
    expect(mid.x).toBeCloseTo(0.5, 6);
    expect(mid.T).toBeCloseTo(sat.f[2], 6);
    expect(stateAt('10', 500).phase).toBe('water');
    expect(stateAt('10', 3400).phase).toBe('super');
    // 압력과 온도가 둘 다 임계값을 넘어야 초임계다
    expect(stateAt('25', 108).phase).toBe('liquid');
    expect(stateAt('25', 1600).phase).toBe('liquid');
    expect(stateAt('25', 3000).phase).toBe('dense');
    expect(stateAt('22.064', snap('22.064', 2070)).phase).toBe('critical');
    // 임계점은 한 점이다. 막대가 가까이 오면 그 점에 붙고, 그 밖에서는 임계점이라 하지 않는다
    for (const h of [2060, 2090, 2115]) expect(snap('22.064', h)).toBe(CRITICAL.h);
    expect(stateAt('22.064', 2050).phase).toBe('liquid');
    expect(stateAt('22.064', 2125).phase).toBe('dense');
    expect(stateAt('22.064', 105).phase).toBe('liquid');
    expect(stateAt('22.064', 3000).phase).toBe('dense');
    expect(saturated('22.064')).toBeNull();
    expect(snap('10', sat.f[0] + 10)).toBe(sat.f[0]);
    for (const p of Object.keys(ISOBAR) as Pressure[]) expect(stateAt(p, heatRange(p)[1]).T).toBeCloseTo(600, 0);
  });
  it('등압선 토막의 끝', () => {
    const r = isobarBetween('10', STATE.p2.s, STATE.p3.s);
    expect(r[r.length - 1][1]).toBeCloseTo(500, 0);
    expect(r[0][1]).toBeCloseTo(STATE.p2.T, 0);
  });
});

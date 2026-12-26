import { describe, expect, it } from 'vitest';
import { SWING, impulse, impulseTimes, junction, parallel, pulse, switching, trappedAfter, waveAt } from './surge.math';

const Z = [0, 30, 100, 400, 1600, Infinity];
describe('이음매의 반사와 투과', () => {
  it('이음매에서 전압이 같고, 들어간 전류와 나간 전류가 같다', () => {
    for (const z2 of Z) {
      const { rho, tau, rhoI, tauI } = junction(400, z2);
      expect(1 + rho).toBeCloseTo(tau, 12);
      expect(1 + rhoI).toBeCloseTo(tauI, 12);
      if (z2 !== 0 && z2 !== Infinity) {
        expect(tauI).toBeCloseTo((tau * 400) / z2, 12);
        // 전력: 입사 = 반사 + 투과
        expect(1 / 400).toBeCloseTo(rho ** 2 / 400 + tau ** 2 / z2, 12);
      }
      for (const phase of [0.2, 0.4, 0.45, 0.55, 0.7, 0.9]) {
        const [a, b] = [waveAt(-1e-9, phase, 400, z2), waveAt(1e-9, phase, 400, z2)];
        expect(a.v).toBeCloseTo(b.v, 6);
        expect(a.i).toBeCloseTo(b.i, 6);
      }
    }
  });
  it('개방단은 전압 2배에 전류 0, 단락단은 전압 0에 전류 2배, 같은 값이면 반사가 없다', () => {
    expect([junction(400, Infinity).tau, junction(400, Infinity).tauI]).toEqual([2, 0]);
    expect([junction(400, 0).tau, junction(400, 0).tauI]).toEqual([0, 2]);
    expect(junction(400, 400).rho).toBe(0);
  });
  it('선로 n 개가 만나면 2/n 배가 들어간다', () => {
    for (const n of [2, 3, 4]) expect(junction(300, parallel(Array(n - 1).fill(300))).tau).toBeCloseTo(2 / n, 12);
  });
  it('펄스는 0에서 1 사이다', () => {
    expect([pulse(-0.1), pulse(0.25), pulse(0.6)]).toEqual([0, 1, 0]);
  });
});

describe('충전전류를 끊을 때', () => {
  it('재점호마다 1, −3, 5배', () => {
    expect([0, 1, 2].map(trappedAfter)).toEqual([1, -3, 5]);
  });
  it('끊기 전에는 전원과 같고, 끊는 때에 전류는 0이며 전압은 최대다', () => {
    expect(switching(-0.1, 2).v).toBeCloseTo(switching(-0.1, 2).e, 12);
    expect(switching(-1e-9, 0).i).toBeCloseTo(0, 6);
    expect(switching(0, 0).v).toBe(1);
    expect(switching(0.9, 1).v).toBeCloseTo(-3, 12);
    expect(switching(1.4, 2).v).toBeCloseTo(5, 12);
    expect(switching(0.3, 2).v).toBe(1);
  });
  it('차단기 양단은 아크로 이어진 동안 0 이고, 끊긴 뒤에는 전원과 남은 전압의 차다', () => {
    for (const k of [1, 2]) {
      const at = k / 2;
      for (const d of [0, SWING / 2, SWING - 1e-9]) expect(switching(at + d, 2)).toMatchObject({ on: true, across: 0 });
      const after = switching(at + SWING + 1e-9, 2);
      expect(after.on).toBe(false);
      expect(after.across).toBeCloseTo(after.e - trappedAfter(k), 12);
      // 점호 직전의 양단은 2배, 4배로 커지고, 다시 끊긴 순간의 회복 전압도 같다
      expect(Math.abs(switching(at - 1e-9, 2).across)).toBeCloseTo(2 * k, 6);
      expect(Math.abs(Math.cos(2 * Math.PI * at) - trappedAfter(k))).toBeCloseTo(2 * k, 12);
    }
    expect(switching(-0.2, 2).across).toBe(0);
  });
});

it('지수 두 개의 파형이 1.2/50 μs 다', () => {
  const t = impulseTimes();
  expect(t.front).toBeCloseTo(1.2, 1);
  expect(t.tail).toBeCloseTo(50, 0);
  expect(impulse(t.t30)).toBeCloseTo(0.3, 6);
});

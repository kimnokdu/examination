import { describe, expect, it } from 'vitest';
import { M, powers, syncOmega } from './induction.math';
import { BASE, extForStart, meets, peak, rotorAt, running, simpleSm, simpleTmax, simpleTorque, slipAtMax, torquePercent } from './torque.math';

const grid = (f: (s: number) => number) => {
  let [s, v] = [0, 0];
  for (let i = 1; i <= 20000; i++) { const t = f(i / 10000); if (t > v) [s, v] = [i / 10000, t]; }
  return { s, v };
};
const tmax0 = grid((s) => rotorAt(s, BASE.r2).T).v;

describe('토크와 비례추이', () => {
  it('2차 회로에서 셈한 토크가 식과 같고, 최대의 슬립은 r2/x2, 높이는 r2 와 상관없다', () => {
    for (const k of [1, 2, 3, 5, 8]) {
      const m = grid((s) => rotorAt(s, k * BASE.r2).T);
      expect(m.s).toBeCloseTo(slipAtMax(k), 3);
      expect(m.v).toBeCloseTo(tmax0, 4);
      for (const s of [0.02, 0.2, 0.7, 1]) expect((100 * rotorAt(s, k * BASE.r2, 0.9).T) / tmax0).toBeCloseTo(torquePercent(s, k, 0.9), 6);
    }
    expect(tmax0).toBeCloseTo((3 * BASE.E2 ** 2) / (2 * BASE.x2 * ((2 * Math.PI * BASE.Ns) / 60)), 4);
    expect(torquePercent(1, 5)).toBeCloseTo(100);
    expect(torquePercent(1, 8)).toBeLessThan(100);
  });
  it('토크는 전압의 제곱에 비례한다', () => {
    expect(rotorAt(0.05, 0.2, 0.9).T / rotorAt(0.05, 0.2).T).toBeCloseTo(0.81, 9);
  });
  it('비례추이: r2/s 가 같으면 전류, 역률, 2차 입력, 토크는 같고 출력, 동손, 효율은 다르다', () => {
    const a = rotorAt(0.04, 0.2);
    for (const k of [2, 3]) {
      const b = rotorAt(0.04 * k, 0.2 * k);
      for (const key of ['I', 'pf', 'P2', 'T'] as const) expect(b[key]).toBeCloseTo(a[key], 9);
      expect(b.Pc2).toBeCloseTo(k * a.Pc2, 6);
      expect(b.Po).toBeLessThan(a.Po);
      const m = { ...M, r2: k * M.r2 };
      expect(running(0.04 * k, m).I1).toBeCloseTo(running(0.04).I1, 9);
      expect(powers(0.04 * k, m).P1).toBeCloseTo(powers(0.04).P1, 6);
      expect(running(0.04 * k, m).eta).toBeLessThan(running(0.04).eta);
    }
  });
  it('1차 임피던스를 넣은 최대 토크의 식', () => {
    const m = grid((s) => simpleTorque(s));
    expect(m.s).toBeCloseTo(simpleSm(), 3);
    expect(m.v).toBeCloseTo(simpleTmax(), 4);
    expect(simpleTorque(0.04) * syncOmega(M)).toBeGreaterThan(0);
  });
  it('바깥 저항 √(r1²+X²) − r2′ 를 넣으면 간이 등가회로의 토크가 기동 때 최대가 된다', () => {
    const m = { ...M, r2: M.r2 + extForStart() };
    expect(simpleSm(m)).toBeCloseTo(1, 9);
    expect(simpleTorque(1, m)).toBeCloseTo(simpleTmax(), 9);
    expect(grid((s) => simpleTorque(s, m)).s).toBe(1);
  });
  it('부하 토크가 최대 토크보다 크면 어느 속도에서도 모터의 토크가 모자라 계속 느려진다', () => {
    const load = 1.01 * peak().T;
    for (let i = 1; i <= 1000; i++) expect(running(i / 1000).T).toBeLessThan(load);
  });
  it('부하 토크 60%는 최대 토크 앞뒤에서 한 번씩 만난다', () => {
    const top = peak();
    const [a, b] = meets(0.6 * top.T);
    expect(a).toBeLessThan(top.s);
    expect(b).toBeGreaterThan(top.s);
    expect(running(1).T).toBeLessThan(0.6 * top.T);
  });
});

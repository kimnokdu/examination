import { describe, expect, it } from 'vitest';
import { compensator, currents, direction, fanKw, hoistKw, IDLE, pumpKw, reactor, REV_IDLE, revRun, revToggle, run, STAR, starDelta, toggle, YD, type RevState, type RunState } from './motor.math';

/** 단추를 어떤 차례로 눌러도 닿을 수 있는 상태를 모두 모은다 */
function reach<S>(start: S, keys: string[], step: (s: S, k: never) => S): S[] {
  const seen = new Map([[JSON.stringify(start), start]]);
  for (const s of seen.values()) for (const k of keys) {
    const n = step(s, k as never);
    if (!seen.has(JSON.stringify(n))) seen.set(JSON.stringify(n), n);
  }
  return [...seen.values()];
}

describe('용량', () => {
  it('본문의 예제', () => {
    expect(pumpKw(12 / 60, 20, 1.2, 0.6)).toBeCloseTo(78.4, 9);
    expect(hoistKw(5, 30, 0.75)).toBeCloseTo(32.68, 2);
    expect(fanKw(600, 50, 1.2, 0.6)).toBeCloseTo(9.8, 1);
    expect((9.8 * 5000 * 0.5) / 0.75 / 1000).toBeCloseTo(32.67, 2);
  });
});

describe('자기유지 회로', () => {
  const all = reach<RunState>(IDLE, ['on', 'off', 'trip'], toggle);
  it('정지나 과부하 중에는 코일이 붙지 않고, 기동을 누르면 붙는다', () => {
    for (const s of all) {
      if (s.off || s.trip) expect(s.mc).toBe(false);
      else if (s.on) expect(s.mc).toBe(true);
    }
  });
  it('손을 떼어도 유지하고, 정지와 과부하로 풀리며, 복귀해도 저절로 붙지 않는다', () => {
    expect(run('on', 'on').mc).toBe(true);
    expect(run('on', 'on', 'off').mc).toBe(false);
    expect(run('on', 'on', 'off', 'off').mc).toBe(false);
    expect(run('on', 'on', 'trip').mc).toBe(false);
    expect(run('on', 'on', 'trip', 'trip').mc).toBe(false);
  });
  it('전류와 접점이 맞는다', () => {
    for (const s of all) {
      const c = currents(s);
      expect(c.trunk).toBe(s.mc);
      expect(c.main).toBe(s.mc);
      expect(c.button).toBe(s.mc && s.on);
      expect(c.red).not.toBe(c.green);
    }
  });
});

describe('정·역 회로', () => {
  const all = reach<RevState>(REV_IDLE, ['f', 'r', 'off'], revToggle);
  it('두 접촉기는 함께 붙지 않는다', () => {
    expect(all.length).toBeGreaterThan(8);
    for (const s of all) expect(s.mcf && s.mcr).toBe(false);
  });
  it('도는 중의 반대 단추는 듣지 않고, 정지 뒤에는 듣는다', () => {
    expect(direction(revRun('f', 'f', 'r'))).toBe(1);
    expect(direction(revRun('f', 'f', 'off', 'off', 'r'))).toBe(-1);
    expect(direction(revRun('r', 'r', 'f'))).toBe(-1);
    expect(direction(REV_IDLE)).toBe(0);
  });
});

describe('Y-Δ 회로', () => {
  it('Y와 Δ는 함께 붙지 않고, Y 접점이 떨어지기 전에는 Δ가 붙지 않는다', () => {
    for (let t = 0; t <= YD.period; t += 0.02) {
      const s = starDelta(t);
      expect(s.mcy && s.mcd).toBe(false);
      expect(s.yHeld && s.mcd).toBe(false);
      if (s.mcy || s.mcd) expect(s.mc).toBe(true);
    }
  });
  it('차례: 정지, Y, 사이 틈, Δ, 정지', () => {
    const kind = (t: number) => { const s = starDelta(t); return s.mcy ? 'Y' : s.mcd ? 'D' : s.mc ? 'gap' : 'off'; };
    expect([0.5, 1.2, 4, 7.2, 8, 11, 11.8].map(kind)).toEqual(['off', 'Y', 'Y', 'gap', 'D', 'off', 'off']);
  });
  it('기동 전류와 토크의 비', () => {
    expect(STAR.current).toBeCloseTo(STAR.winding ** 2, 12);
    expect(reactor(0.65)).toEqual({ current: 0.65, torque: 0.65 * 0.65 });
    expect(compensator(0.65).current).toBeCloseTo(0.4225, 12);
  });
});

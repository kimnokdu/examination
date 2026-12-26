import { describe, expect, it } from 'vitest';
import { compensator, currents, direction, fanKw, hoistKw, IDLE, pumpKw, reactor, REV_IDLE, revRun, revToggle, run, STAR, starDelta, toggle, ydBranches, ydCurrent, YD_SOURCE, type RevState, type RunState } from './motor.math';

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
  const times = Array.from({ length: 1200 }, (_, i) => i * 0.01 + 0.005);
  it('Y와 Δ는 함께 붙지 않고, Y 접점이 떨어지기 전에는 Δ 코일이 켜지지 않는다', () => {
    for (const t of times) {
      const s = starDelta(t);
      expect(s.mcy && s.mcd).toBe(false);
      expect(s.yMain && s.dMain).toBe(false);
      expect(s.yMain && s.mcd).toBe(false);
      if (s.mcy) expect(s.yMain).toBe(true);
      if (s.dMain) expect(s.mcd).toBe(true);
      if (s.mcy || s.mcd || s.yMain || s.dMain) expect(s.mc).toBe(true);
    }
  });
  it('차례: 정지, Y, Y 떨어지는 중, 둘 다 떨어진 틈, Δ, 정지', () => {
    const order = times.map((t) => starDelta(t).stage).filter((v, i, a) => v !== a[i - 1]);
    expect(order).toEqual(['off', 'Y', 'drop', 'gap', 'D', 'off']);
  });
  it('회로에서 셈한 코일이 상태와 같다', () => {
    for (const t of times) {
      const s = starDelta(t);
      const { coils } = ydCurrent(ydBranches(s));
      expect([coils.has('MC'), coils.has('T'), coils.has('MCY'), coils.has('MCD')]).toEqual([s.mc, s.mc, s.mcy, s.mcd]);
    }
  });
  it('켜진 선은 전원에서 코일까지 끊김 없이 이어진다', () => {
    for (const t of times) {
      const all = ydBranches(starDelta(t));
      const { live, coils } = ydCurrent(all);
      const on = all.filter((b) => live.has(b.id));
      for (const b of on) expect(b.closed).toBe(true);
      const ends = on.flatMap((b) => [String(b.pts[0]), String(b.pts[b.pts.length - 1])]);
      // 켜진 토막의 끝은 전원과 아래 모선 말고는 반드시 다른 켜진 토막에 닿는다
      for (const e of ends) if (e !== String(YD_SOURCE) && !e.endsWith(',212')) expect(ends.filter((x) => x === e).length).toBeGreaterThan(1);
      const reached = new Set([String(YD_SOURCE)]);
      for (let n = 0; n < on.length; n++) for (const b of on) {
        const [a, z] = [String(b.pts[0]), String(b.pts[b.pts.length - 1])];
        if (reached.has(a) || reached.has(z)) reached.add(a).add(z);
      }
      for (const e of ends) expect(reached.has(e)).toBe(true);
      expect(on.filter((b) => b.coil).map((b) => b.coil).sort()).toEqual([...coils].sort());
    }
  });
  it('Δ로 운전할 때 MCD까지의 가로줄이 모두 살아 있다', () => {
    const { live } = ydCurrent(ydBranches(starDelta(9)));
    for (const id of ['w8', 'w9', 'd1']) expect(live.has(id)).toBe(true);
    expect(live.has('y1')).toBe(false);
  });
  it('기동 전류와 토크의 비', () => {
    expect(STAR.current).toBeCloseTo(STAR.winding ** 2, 12);
    expect(reactor(0.65)).toEqual({ current: 0.65, torque: 0.65 * 0.65 });
    expect(compensator(0.65).current).toBeCloseTo(0.4225, 12);
  });
});

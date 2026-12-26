import { describe, expect, it } from 'vitest';
import { along, carnot, SF10, shareTo, stateOn, improved, legAt, legs, outline, rankine, regen, reheat, satTemp10, type Mode } from './cycle.math';
import { STATE } from './steam.data';

describe('사이클', () => {
  it('효율: 랭킨 41.9, 재열 43.4, 재생 45.0 %', () => {
    expect(rankine().eta * 100).toBeCloseTo(41.9, 1);
    expect(reheat().eta * 100).toBeCloseTo(43.4, 1);
    expect(regen().eta * 100).toBeCloseTo(45.0, 1);
    expect(regen().y).toBeCloseTo(0.236, 3);
    expect(satTemp10()).toBeCloseTo(311, 0);
  });
  it('받은 열 = 버린 열 + 한 일', () => {
    for (const r of [rankine(), reheat(), regen()]) expect(r.q1 - r.q2).toBeCloseTo(r.wT - r.wP, 1);
  });
  it('건도', () => {
    expect(rankine().x).toBeCloseTo(0.773, 2);
    expect(reheat().x).toBeCloseTo(0.879, 2);
  });
  it('어느 사이클도 카르노를 넘지 못한다', () => {
    const limit = carnot(500, STATE.p1.T);
    expect(limit * 100).toBeCloseTo(60.4, 1);
    for (const r of [rankine(), reheat(), regen()]) expect(r.eta).toBeLessThan(limit);
  });
  it('압력과 온도를 올리고 복수기 압력을 내리면 효율이 오른다', () => {
    expect(improved(10, 500, 5).eta).toBeCloseTo(rankine().eta, 3);
    for (const T of [400, 500, 600] as const) for (const pc of [5, 20, 100] as const) {
      expect(improved(15, T, pc).eta).toBeGreaterThan(improved(10, T, pc).eta);
      expect(improved(10, T, pc).eta).toBeGreaterThan(improved(5, T, pc).eta);
      // 압력만 올리면 출구의 습분이 는다
      expect(improved(15, T, pc).x).toBeLessThan(improved(5, T, pc).x);
    }
    for (const p of [5, 10, 15] as const) {
      expect(improved(p, 600, 5).eta).toBeGreaterThan(improved(p, 500, 5).eta);
      expect(improved(p, 500, 5).eta).toBeGreaterThan(improved(p, 500, 20).eta);
      const o = outline(p, 500, 5);
      expect(Math.max(...o.map(([, T]) => T))).toBeCloseTo(500, 0);
      expect(o[0]).toEqual(o[o.length - 1]);
    }
  });
  it.each(['rankine', 'reheat', 'regen'] as Mode[])('%s: 길이 끊기지 않고 한 바퀴 돈다', (mode) => {
    const list = legs(mode);
    list.forEach((l, i) => {
      const next = list[(i + 1) % list.length];
      const [a, b] = [l.ts[l.ts.length - 1], next.ts[0]];
      expect(Math.abs(a[0] - b[0])).toBeLessThan(0.02);
      expect(Math.abs(a[1] - b[1])).toBeLessThan(1.5);
      const [c, d] = [l.plant[l.plant.length - 1], next.plant[0]];
      expect([l.id, Math.hypot(c[0] - d[0], c[1] - d[1]) < 1]).toEqual([l.id, true]);
    });
    expect(legAt(list, 0)).toEqual({ index: 0, u: 0 });
    expect(legAt(list, 0.999).index).toBe(list.length - 1);
  });
  /** 장치 그림에서 상태가 바뀔 수 있는 곳: [x0, x1, y0, y1] */
  const DEVICES: Record<string, [number, number, number, number]> = {
    pump: [253, 271, 125, 143], pump2: [113, 131, 125, 143], boil: [12, 96, 6, 152], turb: [176, 244, 14, 62], turb2: [176, 244, 14, 62],
    high: [130, 166, 24, 52], reheat: [12, 96, 6, 152], low: [204, 244, 14, 62], cond: [266, 328, 94, 118], heater: [148, 196, 120, 148],
  };
  it.each(['rankine', 'reheat', 'regen'] as Mode[])('%s: 장치 그림의 점과 T-s 의 점은 늘 같은 상태다', (mode) => {
    for (const leg of legs(mode)) {
      const [x0, x1, y0, y1] = DEVICES[leg.id];
      const inside = ([x, y]: [number, number]) => x >= x0 - 1e-6 && x <= x1 + 1e-6 && y >= y0 - 1e-6 && y <= y1 + 1e-6;
      const [enter, leave] = [leg.gates[0], leg.gates[leg.gates.length - 1]];
      expect([leg.id, inside(enter.at), inside(leave.at)]).toEqual([leg.id, true, true]);
      // 들어갈 때는 처음 상태, 나올 때는 끝 상태
      expect(stateOn(leg, shareTo(leg.plant, enter.at), 100, 1).q).toBeCloseTo(0, 9);
      expect(stateOn(leg, shareTo(leg.plant, leave.at), 100, 1).q).toBeCloseTo(1, 9);
      for (let i = 0; i <= 400; i++) {
        const u = i / 400;
        const { q } = stateOn(leg, u, 100, 1);
        // 상태가 처음도 끝도 아니면 점은 장치 안에 있다
        if (q > 1e-6 && q < 1 - 1e-6) expect([leg.id, u, inside(along(leg.plant, u))]).toEqual([leg.id, u, true]);
      }
      if (leg.side?.gates.length) {
        expect(stateOn(leg.side, 0, 100, 1).q).toBe(0);
        expect(stateOn(leg.side, 1, 100, 1).q).toBe(1);
      }
    }
  });
  it('재생: 추기는 터빈의 증기에서 갈라져 급수가열기 안에서만 급수와 같은 상태가 된다', () => {
    const list = legs('regen');
    const leg = (id: string) => list.find((l) => l.id === id)!;
    const [main, heater] = [leg('turb2'), leg('heater')];
    // 갈라지는 자리와 상태
    expect(main.side!.plant[0]).toEqual(main.plant[0]);
    expect(main.side!.ts[0]).toEqual(main.ts[0]);
    // 상태가 바뀌는 길은 가열기 상자(x 148~196, y 120~148) 안에 있다
    for (const [x, y] of heater.side!.plant) expect(x >= 148 && x <= 196 && y >= 120 && y <= 148).toBe(true);
    expect(heater.side!.ts[0]).toEqual(main.ts[0]);
    // 만날 때는 가열기를 나가는 급수와 같은 상태다
    const [a, b] = [heater.side!.ts.at(-1)!, heater.ts.at(-1)!];
    expect(Math.abs(a[0] - b[0])).toBeLessThan(0.02);
    expect(Math.abs(a[1] - b[1])).toBeLessThan(0.5);
  });
  it('보일러에서 끓기 시작하는 때에 점이 관의 색이 바뀌는 자리에 온다', () => {
    const boil = legs('rankine')[1];
    const u = shareTo(boil.plant, [28, 80]);
    const { q } = stateOn(boil, u, 100, 1);
    expect(along(boil.ts.map(([a, t]): [number, number] => [a * 100, t]), q)[0] / 100).toBeCloseTo(SF10, 2);
  });
  it('꺾은선 위의 자리', () => {
    expect(along([[0, 0], [10, 0], [10, 10]], 0.75)).toEqual([10, 5]);
  });
});

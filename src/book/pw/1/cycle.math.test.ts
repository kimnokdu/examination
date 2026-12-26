import { describe, expect, it } from 'vitest';
import { along, boilPlace, carnot, SF10, improved, legAt, legs, outline, rankine, regen, reheat, satTemp10, type Mode } from './cycle.math';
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
  it('보일러에서 끓기 시작하는 때에 점이 관의 색이 바뀌는 자리에 온다', () => {
    const boil = legs('rankine')[1];
    let u = 0;
    while (!boilPlace(boil.ts, boil.plant, u, 100, 1, [28, 80]).steam) u += 0.001;
    const [x, y] = along(boil.plant, boilPlace(boil.ts, boil.plant, u, 100, 1, [28, 80]).plantU);
    expect(x).toBe(28);
    expect(y).toBeCloseTo(80, 0);
    expect(along(boil.ts.map(([a, t]): [number, number] => [a * 100, t]), u)[0] / 100).toBeCloseTo(SF10, 1);
  });
  it('꺾은선 위의 자리', () => {
    expect(along([[0, 0], [10, 0], [10, 10]], 0.75)).toEqual([10, 5]);
  });
});

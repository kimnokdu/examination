import { describe, expect, it } from 'vitest';
import { fault, firstPeak, GRID, parallel, percentZ, rebase, shortWave, type Plant, type Point } from './short-circuit.math';

const PLANTS: Plant[] = ['one', 'two', 'reactor'];
const POINTS: Point[] = [0, 1, 2];

describe('%임피던스와 3상 단락', () => {
  it('%Z = PZ/10V² 는 I_n Z / E 와 같다', () => {
    const [p, z, v] = [100, 1.05, 22.9];
    const [i, e] = [(p * 1e6) / (Math.sqrt(3) * v * 1e3), (v * 1e3) / Math.sqrt(3)];
    expect(percentZ(p, z, v)).toBeCloseTo((i * z * 100) / e, 9);
    expect(rebase(10, 40, 100)).toBe(25);
    expect(parallel(25, 25)).toBeCloseTo(12.5, 12);
  });
  it('기준용량을 바꿔도 단락전류, 단락용량, 전압은 같다', () => {
    for (const plant of PLANTS) for (const point of POINTS) {
      const a = fault(100, plant, point);
      for (const base of [10, 20, 50, 200, 500]) {
        const b = fault(base, plant, point);
        expect(b.short).toBeCloseTo(a.short, 9);
        expect(b.mva).toBeCloseTo(a.mva, 7);
        b.volts.forEach((v, k) => expect(v).toBeCloseTo(a.volts[k], 9));
        expect(b.total / a.total).toBeCloseTo(base / 100, 9);
      }
    }
  });
  it('옴법으로 셈해도 같다', () => {
    const v = GRID.lowKv;
    const ohm = v ** 2 / GRID.sourceMva + ((GRID.trPz / 100) * v ** 2) / GRID.trMva + GRID.lineOhm;
    expect(fault(100, 'one', 2).short).toBeCloseTo(v / Math.sqrt(3) / ohm, 6);
  });
  it('본문에 적은 값', () => {
    expect(fault(100, 'one', 0).short).toBeCloseTo(7.5, 1);
    expect(fault(100, 'one', 1).short).toBeCloseTo(8.4, 1);
    expect(fault(100, 'one', 2).short).toBeCloseTo(5.04, 2);
    expect(fault(100, 'two', 1).short).toBeCloseTo(14.41, 2);
    expect(fault(100, 'two', 1).enough).toBe(false);
    expect(fault(100, 'reactor', 1).short).toBeCloseTo(9.17, 2);
    expect(fault(100, 'reactor', 1).enough).toBe(true);
    expect(fault(100, 'one', 2).volts[1]).toBeCloseTo(40, 0);
  });
  it('단락전류는 0 에서 시작하고, 직류분은 단락 순간의 위상이 정한다', () => {
    for (const on of [0, 30, 90, 150]) for (const r of [1, 10, 30]) expect(shortWave(0, on, r).i).toBeCloseTo(0, 12);
    const lag = shortWave(0, 0, 10).lag;
    expect(shortWave(1, lag, 10).dc).toBeCloseTo(0, 12);
    expect(firstPeak(lag, 10)).toBeCloseTo(1, 4);
    expect(firstPeak(0, 30)).toBeGreaterThan(1.85);
    expect(firstPeak(0, 30)).toBeLessThan(2);
  });
});

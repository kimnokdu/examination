import { describe, expect, it } from 'vitest';
import { circulating, currentAt, emfA, emfB, gap, maxLoad, share } from './parallel.math';

describe('병렬운전', () => {
  it('부하 분담은 용량에 비례하고 %임피던스에 반비례한다', () => {
    const a = { p: 300, z: 4 };
    const b = { p: 500, z: 5 };
    expect(share(560, a, b)).toEqual([240, 320]);
    // 옴으로 고친 임피던스(z/p 에 비례)의 전압강하가 같다
    const [pa, pb] = share(560, a, b);
    expect((pa * a.z) / a.p).toBeCloseTo((pb * b.z) / b.p, 12);
    const same = share(400, { p: 100, z: 5 }, { p: 300, z: 5 });
    expect(same).toEqual([100, 300]);
  });
  it('과부하 없는 최대 부하에서는 %임피던스가 작은 쪽이 먼저 정격이 된다', () => {
    const a = { p: 300, z: 4 };
    const b = { p: 500, z: 5 };
    expect(maxLoad(a, b)).toBeCloseTo(700, 9);
    const [pa, pb] = share(700, a, b);
    expect(pa).toBeCloseTo(300, 9);
    expect(pb).toBeLessThan(500);
  });
  it('순환전류', () => {
    expect(gap('same')).toBe(0);
    expect(circulating('ratio')).toBeCloseTo(0.5, 9);
    expect(circulating('polarity')).toBeCloseTo(20, 9);
    expect(gap('shift')).toBeCloseTo(2 * Math.sin(Math.PI / 12), 12);
    expect(circulating('shift')).toBeCloseTo(5.18, 2);
    // 전류는 차전압보다 90° 늦다
    for (const c of ['ratio', 'polarity', 'shift'] as const) {
      const diff = (wt: number) => emfA(wt) - emfB(c)(wt);
      for (const wt of [0.3, 1.7, 4]) expect(currentAt(c, wt)).toBeCloseTo(diff(wt - Math.PI / 2) / gap(c), 9);
    }
  });
});

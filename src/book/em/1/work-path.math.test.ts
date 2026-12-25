import { describe, expect, it } from 'vitest';
import { A, along, B, force, stairs, WAYS, type Route } from './work-path.math';

const last = (v: number[]) => v[v.length - 1];
const ROUTES: Route[] = ['bent', 'straight', 'far'];

describe('+1 C 을 옮기는 일', () => {
  it('힘은 Q 에서 멀어지는 쪽이고 거리의 제곱에 반비례한다', () => {
    expect(force([1, 0])).toEqual([9, 0]);
    expect(force([0, -3])[1]).toBeCloseTo(-1);
  });
  it('세 길은 모두 B 에서 A 까지 가고, 길이는 다르지만 일은 똑같이 6 J 이다. 곧 V_AB = V_A − V_B 다', () => {
    for (const r of ROUTES) {
      const way = WAYS[r];
      expect([along(way, 0).at, along(way, 1).at].flat().map((v) => +v.toFixed(6))).toEqual([...B, ...A].map((v) => +v.toFixed(6)));
      expect(last(way.w), r).toBeCloseTo(6, 3);
      expect(last(way.w), r).toBeCloseTo(9 / Math.hypot(...A) - 9 / Math.hypot(...B), 3);
    }
    expect(last(WAYS.straight.s)).toBeCloseTo(Math.sqrt(7));
    expect(last(WAYS.bent.s)).toBeCloseTo(2 + Math.PI / 3, 3);
    expect(last(WAYS.far.s)).toBeGreaterThan(6);
  });
  it('도중의 일도 그 점의 거리만으로 정해진다: 9/r − 3', () => {
    for (const r of [...ROUTES, 'loop'] as Route[]) for (const u of [0.1, 0.35, 0.6, 0.85, 1]) {
      const { at, w } = along(WAYS[r], u);
      expect(w, `${r} ${u}`).toBeCloseTo(9 / Math.hypot(...at) - 3, 2);
    }
  });
  it('먼 길은 0.75 m 까지 다가가 9 J 이 되었다가 6 J 로 돌아온다', () => {
    expect(Math.max(...WAYS.far.w)).toBeCloseTo(9, 2);
  });
  it('한 바퀴 돌아오면 일의 합이 0 이다', () => {
    expect(last(WAYS.loop.w)).toBeCloseTo(0, 3);
  });
});

describe('길을 계단으로 나누기', () => {
  it('호를 도는 동안에는 일이 없다', () => {
    const { s, w } = WAYS.bent;
    const from = s.findIndex((v) => v >= 2);
    expect(w[from]).toBeCloseTo(last(w));
  });
  it('다가간 조각만 모으면 어느 길이나 3 m 에서 1 m 까지다', () => {
    for (const r of ROUTES) {
      const all = stairs(WAYS[r], 9);
      expect(all[0].r0).toBeCloseTo(3);
      expect(last(all.map((c) => c.r1))).toBeCloseTo(1);
      all.slice(1).forEach((c, i) => expect(c.r0).toBeCloseTo(all[i].r1));
      expect(all.reduce((sum, c) => sum + 9 / c.r1 - 9 / c.r0, 0)).toBeCloseTo(6);
    }
  });
  it('먼 길은 Q 를 거꾸로 300° 돈다', () => {
    const all = stairs(WAYS.far, 16);
    expect(((last(all.map((c) => c.a1)) - all[0].a0) * 180) / Math.PI).toBeCloseTo(-300);
  });
});

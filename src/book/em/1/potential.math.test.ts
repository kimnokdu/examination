import { describe, expect, it } from 'vitest';
import { contour, fan, field, GAP, LAYOUTS, outline, potential, type Layout, type Spot } from './potential.math';

const { one, opposite, same } = LAYOUTS;
const last = <T,>(l: readonly T[]) => l[l.length - 1];
const each: Layout[] = ['one', 'opposite', 'same'];

describe('전위와 전계', () => {
  it('1 nC 에서 1 m 는 9 V, 3 m 는 3 V 다', () => {
    expect(potential(one, 1, 0)).toBeCloseTo(9);
    expect(potential(one, 0, 3)).toBeCloseTo(3);
  });
  it('전계는 전위가 줄어드는 기울기다: E = −grad V', () => {
    const h = 1e-5;
    for (const name of each) for (const [x, p] of [[0.4, 1.1], [-2.6, 0.7], [3, 2]] as Spot[]) {
      const list = LAYOUTS[name];
      const [ex, ep] = field(list, x, p);
      expect(ex).toBeCloseTo(-(potential(list, x + h, p) - potential(list, x - h, p)) / (2 * h), 5);
      expect(ep).toBeCloseTo(-(potential(list, x, p + h) - potential(list, x, p - h)) / (2 * h), 5);
    }
  });
  it('두 전하의 한가운데: 부호가 다르면 전위만 0, 같으면 전계만 0 이다', () => {
    expect(potential(opposite, 0, 0)).toBeCloseTo(0);
    expect(field(opposite, 0, 0)[0]).toBeCloseTo((2 * 9) / GAP ** 2);
    expect(potential(same, 0, 0)).toBeCloseTo(10);
    expect(field(same, 0, 0)).toEqual([0, 0]);
  });
});

describe('등전위면', () => {
  it('어디서나 전위가 같다', () => {
    for (const [name, levels] of [['one', [3, 6, 18]], ['opposite', [15, 2, 0.5, 0, -0.5, -6]], ['same', [18, 12, 10.5, 9.5, 6, 5]]] as const)
      for (const level of levels) for (const l of outline(LAYOUTS[name], level, 4.4)) for (const s of l) expect(potential(LAYOUTS[name], ...s), `${name} ${level}`).toBeCloseTo(level, 6);
  });
  it('점전하 하나면 반지름이 9/V 인 공이다', () => {
    const [l] = outline(one, 6, 4.4);
    for (const [x, p] of l) expect(Math.hypot(x, p)).toBeCloseTo(1.5);
  });
  it('전계와 직각이다', () => {
    for (const [name, level] of [['one', 6], ['opposite', 5], ['same', 6], ['same', 14]] as const) for (const l of outline(LAYOUTS[name], level, 4.4, 360)) {
      for (let i = 1; i < l.length; i++) {
        const [dx, dp] = [l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]];
        const [ex, ep] = field(LAYOUTS[name], (l[i][0] + l[i - 1][0]) / 2, (l[i][1] + l[i - 1][1]) / 2);
        if (Math.hypot(dx, dp) > 1e-4) expect(Math.abs(dx * ex + dp * ep) / (Math.hypot(dx, dp) * Math.hypot(ex, ep)), `${name} ${level}`).toBeLessThan(0.02);
      }
    }
  });
  it('부호가 다른 두 전하의 0 V 면은 한가운데 평면이다', () => {
    const l = outline(opposite, 0, 4.4);
    expect(l).toHaveLength(1);
    for (const [x] of l[0]) expect(Math.abs(x)).toBeLessThan(1e-6);
    expect(Math.max(...l[0].map(([, p]) => p))).toBeCloseTo(4.4);
  });
  it('부호가 같으면 10 V 보다 높을 때 둘로 나뉘고 낮을 때 하나로 붙는다', () => {
    expect(outline(same, 10.2, 4.4)).toHaveLength(2);
    expect(outline(same, 9.8, 4.4)).toHaveLength(1);
    const [l] = outline(same, 6, 4.4);
    expect(l[0][1]).toBeCloseTo(0);
    expect(last(l)[1]).toBeCloseTo(0);
    expect(l[0][0]).toBeCloseTo(-last(l)[0]);
    expect(Math.abs(l[0][0])).toBeCloseTo((3 + Math.sqrt(9 + 4 * GAP ** 2)) / 2);
  });
});

describe('평면에 펼친 그림', () => {
  it('등전위선은 닫혀 있고, 그림 밖으로 나가는 것만 열려 있다', () => {
    expect(contour(one, 9, 4)[0].closed).toBe(true);
    expect(contour(same, 6, 4)[0].closed).toBe(true);
    const zero = contour(opposite, 0, 4)[0];
    expect(zero.closed).toBe(false);
    expect([zero.points[0][1], last(zero.points)[1]].map(Math.abs)).toEqual([expect.closeTo(4), expect.closeTo(4)]);
    for (const c of [...contour(opposite, 1.5, 4), zero]) for (let i = 1; i < c.points.length; i++) expect(Math.hypot(c.points[i][0] - c.points[i - 1][0], c.points[i][1] - c.points[i - 1][1])).toBeLessThan(0.6);
  });
  it('두 전하의 판은 한가운데에서 틈 없이 맞닿는다', () => {
    for (const list of [opposite, same]) {
      const edge = (i: number) => fan(list, i, 18, 4, 24, 12).map(last).filter(([x]) => Math.abs(x) < 1e-6).map(([, p]) => +p.toFixed(6)).sort((a, b) => a - b);
      expect(edge(0)).toEqual(edge(1));
      expect(edge(0)[0]).toBeCloseTo(-4);
      expect(last(edge(0))).toBeCloseTo(4);
    }
  });
  it('판의 안쪽 둘레는 전위가 18 V 로 고르다', () => {
    for (const spoke of fan(same, 0, 18, 4, 24, 12)) expect(potential(same, ...spoke[0])).toBeCloseTo(18);
    for (const spoke of fan(opposite, 1, 18, 4, 24, 12)) expect(potential(opposite, ...spoke[0])).toBeCloseTo(-18);
  });
});

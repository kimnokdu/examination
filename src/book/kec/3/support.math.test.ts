import { describe, expect, it } from 'vitest';
import { embedDepth, guy, kindsFor, loadClass, loads, pressure, shown } from './support.math';
import { poleDepth } from '../../../visuals/math/kec';

describe('풍압하중', () => {
  it('을종의 가섭선은 372(다도체 333), 그 밖은 갑종의 절반', () => {
    expect([pressure('A', 'wire'), pressure('B', 'wire'), pressure('C', 'wire')]).toEqual([745, 372, 372.5]);
    expect([pressure('B', 'bundle'), pressure('B', 'rcRound'), pressure('C', 'insulator')]).toEqual([333, 294, 519.5]);
  });
  it('지방과 계절로 고른다', () => {
    expect(kindsFor('plain', 'hot')).toEqual(['A']);
    expect(kindsFor('plain', 'cold')).toEqual(['C']);
    expect(kindsFor('snow', 'cold')).toEqual(['B']);
    expect(kindsFor('coast', 'cold')).toEqual(['A', 'B']);
  });
  it('갑종 직각 방향의 힘', () => {
    const l = loads('A', 'across');
    expect(l.pole).toBeCloseTo(1470, 6);
    expect(l.wire).toBeCloseTo(521.5, 6);
    expect(l.insulators).toBeCloseTo(93.51, 6);
    expect(l.arm).toBe(0);
    expect(l.total).toBeCloseTo(3128.01, 4);
    expect(l.moment).toBeCloseTo(23930.1, 3);
  });
  it('화면에 적는 값은 항끼리 더하면 합이 된다', () => {
    for (const k of ['A', 'B', 'C'] as const) for (const d of ['across', 'along'] as const) {
      const v = shown(loads(k, d));
      expect(v.pole + v.wires + v.insulators + v.arm).toBe(v.total);
    }
  });
  it('전선로 방향이면 가섭선은 빠지고 완금류가 든다', () => {
    const l = loads('A', 'along');
    expect(l.wires).toBe(0);
    expect(l.arm).toBeCloseTo(161.46, 6);
  });
  it('을종은 빙설로 지름이 12 mm 늘고, 병종은 갑종의 절반', () => {
    expect(loads('B', 'across').dia).toBeCloseTo(0.026, 9);
    expect(loads('B', 'across').wire).toBeCloseTo(372 * 0.026 * 50, 6);
    expect(loads('C', 'across').total).toBeCloseTo(loads('A', 'across').total / 2, 6);
  });
});

describe('지지선', () => {
  it('수평 성분은 모멘트를 붙인 높이로 나눈 값', () => {
    const g = guy(23930.1, 5);
    expect(g.horizontal).toBeCloseTo(2658.9, 1);
    expect(g.tension).toBeCloseTo(g.horizontal / (5 / Math.hypot(5, 9)), 9);
    expect(g.tension / 1000).toBeCloseTo(5.475, 3);
    expect(g.breaking).toBeCloseTo(2.5 * g.tension, 9);
  });
  it('당기는 힘이 작아도 허용 인장하중은 4.31 kN 아래로 정하지 않는다', () => {
    const g = guy(23930.1, 9);
    expect(g.tension).toBeLessThan(4310);
    expect(g.breaking).toBeCloseTo(10775, 6);
  });
});

describe('매설 깊이', () => {
  it('전장 15 m, 16 m 의 경계', () => {
    expect(embedDepth(12, 'light')!.depth).toBeCloseTo(2, 9);
    expect(embedDepth(15, 'light')!.depth).toBeCloseTo(2.5, 9);
    expect(embedDepth(15.5, 'light')!.depth).toBe(2.5);
    expect(embedDepth(16, 'light')).toEqual({ depth: 2.5, clause: '가' });
    expect(embedDepth(16.5, 'light')).toEqual({ depth: 2.8, clause: '나' });
    expect(embedDepth(20, 'light')!.depth).toBe(2.8);
    expect(embedDepth(20.5, 'light')).toBeNull();
    expect(embedDepth(18, 'light', 'wood')!.depth).toBe(2.5);
  });
  it('6.8 kN 초과 9.8 kN 이하는 0.3 m 를 더한다', () => {
    expect(embedDepth(13.5, 'mid')).toBeNull();
    expect(embedDepth(14, 'mid')!.depth).toBeCloseTo(14 / 6 + 0.3, 9);
    expect(embedDepth(16, 'mid')!.depth).toBeCloseTo(2.8, 9);
  });
  it('9.81 kN 초과 14.72 kN 이하', () => {
    expect(embedDepth(15, 'heavy')!.depth).toBeCloseTo(3, 9);
    expect(embedDepth(14, 'heavy')!.depth).toBeCloseTo(14 / 6 + 0.5, 9);
    expect(embedDepth(18, 'heavy')!.depth).toBe(3);
    expect(embedDepth(18.5, 'heavy')!.depth).toBe(3.2);
  });
  it('설계하중의 경계', () => {
    expect([loadClass(6.8), loadClass(6.81), loadClass(9.8), loadClass(9.81), loadClass(9.82), loadClass(14.72), loadClass(14.73)])
      .toEqual(['light', 'mid', 'mid', null, 'heavy', 'heavy', null]);
  });
  it('요점 카드의 도해와 같은 값', () => {
    for (const l of [8, 12, 15, 15.5, 16, 17, 20]) expect(embedDepth(l, 'light')!.depth).toBeCloseTo(poleDepth(l, 'light')!, 9);
    for (const l of [14, 15, 16, 20]) expect(embedDepth(l, 'mid')!.depth).toBeCloseTo(poleDepth(l, 'heavy')!, 9);
  });
});

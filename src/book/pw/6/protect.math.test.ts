import { describe, expect, it } from 'vitest';
import { AB, BC, ctOut, diff, diffAt, distance, inMho, LINE_ANGLE, DIST_KNOTS, DIST_PERIOD, MIN_PICK, PAR_KNOTS, PAR_PERIOD, PAR_SPAN, parallel, REACH, SPOTS, zonesAt } from './protect.math';

describe('보호 구간', () => {
  it('겹치면 어느 자리도 어느 구간엔가 들고, 띄우면 빈 자리가 생긴다', () => {
    for (let s = 1; s <= SPOTS.length; s++) { const z = zonesAt(s, true); expect(z.bus || z.line, SPOTS[s - 1]).toBe(true); }
    expect(zonesAt(3, true)).toEqual({ bus: true, line: true });
    expect(zonesAt(3, false)).toEqual({ bus: false, line: false });
  });
});
describe('비율차동', () => {
  it('바깥 고장에서 변류기 오차 10 %는 단순 차동만 속인다', () => {
    const d = diff(10, 0.1, false);
    expect(d.id).toBeCloseTo(1);
    expect(d.ires).toBeCloseTo(9.5);
    expect(d.limit).toBeCloseTo(2.85);
    expect([d.ratio, d.plain]).toEqual([false, true]);
  });
  it('안쪽 고장은 작은 전류에서도 동작한다', () => {
    for (let i = 0.5; i <= 10; i += 0.5) expect(diff(i, 0.1, true).ratio).toBe(true);
    expect(diff(MIN_PICK / 2, 0, true).ratio).toBe(false);
  });
  it('안쪽 고장에서는 i2 가 거꾸로라 차전류가 두 크기의 합이고 오차도 셈에 든다', () => {
    expect(diff(8, 0.1, true)).toMatchObject({ i1: 8, i2: -7.2, id: 15.2, ires: 7.6, limit: 2.28 });
    expect(diff(8, 0, true).id).toBe(16);
  });
  it('화면의 값끼리 셈이 맞는다', () => {
    for (let i = 0.5; i <= 10; i += 0.5) for (let e = 0; e <= 15; e++) for (const inside of [true, false]) {
      const d = diff(i, e / 100, inside);
      expect(d.id).toBeCloseTo(Math.abs(d.i1 - d.i2), 9);
      expect(Math.abs(d.ires - (Math.abs(d.i1) + Math.abs(d.i2)) / 2)).toBeLessThan(0.0051);
      expect(Math.abs(d.limit - Math.max(MIN_PICK, 0.3 * d.ires))).toBeLessThan(0.0051);
    }
  });
  it('차단기가 열리면 전류가 남지 않고, 동작하지 않으면 그대로다', () => {
    expect(diffAt(0.8, 5, 0.1, true, 'ratio').shown).toEqual({ i1: 0, i2: 0, id: 0, ires: 0 });
    expect(diffAt(0.8, 5, 0.1, false, 'ratio').shown.i1).toBe(5);
    expect(diffAt(0.2, 5, 0.1, true, 'ratio').open).toBe(false);
  });
});
describe('변압기 예제', () => {
  it('본문의 예', () => {
    expect(ctOut(30000, 154, 40, true)).toBeCloseTo(4.87, 2);
    expect(ctOut(30000, 22.9, 160, false)).toBeCloseTo(4.73, 2);
  });
});
describe('거리계전', () => {
  it('1단은 자기 선로를 다 덮지 않는다', () => {
    expect(REACH.a[0]).toBeLessThan(AB);
    expect(REACH.a[1]).toBeGreaterThan(AB);
    expect(REACH.a[1]).toBeLessThan(AB + REACH.b[0]);
    expect(REACH.a[2]).toBeGreaterThan(AB + BC);
  });
  it('고장점마다 가까운 차단기가 먼저 연다', () => {
    expect(distance(5.5, 2, false)).toMatchObject({ openA: 0.05, openB: null, flowing: false });
    expect(distance(9.5, 2, false)).toMatchObject({ zoneA: 2, openA: 0.4, openB: null });
    expect(distance(12.5, 2, false)).toMatchObject({ zoneA: 2, zoneB: 1, openB: 0.05, openA: null, aOpen: false });
    expect(distance(12.5, 2, true)).toMatchObject({ openB: null, openA: 0.4 });
    expect(distance(18.5, 2, false)).toMatchObject({ zoneB: 2, openB: 0.4, openA: null });
    expect(distance(18.5, 2, true)).toMatchObject({ openA: 1.5 });
  });
  it('어느 고장점이든 끝에는 전류가 없고, 열린 뒤로 다시 흐르지 않는다', () => {
    for (let x = 0.5; x < AB + BC; x++) for (const fail of [false, true]) {
      let was = true;
      for (let t = 0; t <= 2; t += 0.01) { const d = distance(x, t, fail); expect(d.flowing && !was).toBe(false); was = d.flowing; expect(d.flowing).toBe(!d.aOpen && !d.bOpen); }
      expect(was).toBe(false);
    }
  });
  it('mho 원의 지름이 선로 방향의 도달거리다', () => {
    const a = (LINE_ANGLE * Math.PI) / 180;
    for (const z of [1, 7.9, 8.1, 14]) expect(inMho(z * Math.cos(a), z * Math.sin(a), 8)).toBe(z <= 8);
    // 뒤쪽은 들지 않는다
    expect(inMho(-Math.cos(a), -Math.sin(a), 8)).toBe(false);
  });
});
describe('병행 2회선', () => {
  it('N 쪽의 두 차단기는 전류의 크기가 같고 방향이 반대다', () => {
    for (const a of [0.2, 0.5, 0.9]) {
      const { i, fault } = parallel(a, 0, true);
      expect(i[1]).toBeGreaterThan(0);
      expect(i[3]).toBeCloseTo(-i[1]);
      expect(i[0] + i[1]).toBeCloseTo(fault);
    }
  });
  it('열린 차단기와 끊긴 길에는 전류가 없다', () => {
    for (const a of [0.2, 0.6, 0.9]) for (const dir of [true, false]) for (let t = 0; t <= PAR_SPAN; t += 0.01) {
      const p = parallel(a, t, dir);
      p.open.forEach((o, k) => o && expect(p.i[k]).toBe(0));
      // 2호선은 직렬이라 양 끝의 크기가 같다
      expect(Math.abs(p.i[2])).toBeCloseTo(Math.abs(p.i[3]));
    }
    expect(parallel(0.6, 0.3, true).open).toEqual([false, true, false, false]);
    expect(parallel(0.6, 0.3, false).open).toEqual([false, true, false, true]);
    expect(parallel(0.6, 0.6, true).fault).toBe(0);
  });
});
describe('화면의 때', () => {
  it('짧은 구간이 화면에서 2초보다 길다', () => {
    for (const [knots, period] of [[DIST_KNOTS, DIST_PERIOD], [PAR_KNOTS, PAR_PERIOD]] as const)
      for (let i = 1; i < knots.length; i++) expect((knots[i][0] - knots[i - 1][0]) * period).toBeGreaterThan(1.9);
  });
});

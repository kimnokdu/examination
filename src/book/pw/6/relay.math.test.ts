import { describe, expect, it } from 'vitest';
import { BREAKER, closed, ctWave, driveSense, EDDY, fluxLen, forceLen, inEddy, PATH_KNOTS, PATH_PERIOD, POLES, warp, FAULT_AT, FULL_TRAVEL, multiple, opTime, PATH, pathState, poleFlux, SATURATE, SPAN, travel } from './relay.math';

describe('한시특성', () => {
  it('탭 배수가 1 이하면 어느 것도 동작하지 않는다', () => {
    for (const k of ['inst', 'definite', 'inverse', 'idmt'] as const) expect(opTime(1, 10, k)).toBeNull();
  });
  it('본문의 값: 2배 8초, 3배 3초, 5배 1초', () => {
    expect(opTime(2, 10)).toBeCloseTo(8);
    expect(opTime(3, 10)).toBeCloseTo(3);
    expect(opTime(5, 10)).toBeCloseTo(1);
    expect(opTime(3, 4)).toBeCloseTo(1.2);
    expect(opTime(3, 5)).toBeCloseTo(1.5);
  });
  it('반한시성 정한시는 포화 전에는 반한시와 같고 그 뒤로 일정하다', () => {
    expect(opTime(4, 10, 'idmt')).toBeCloseTo(opTime(4, 10, 'inverse')!);
    expect(opTime(8, 10, 'idmt')).toBeCloseTo(opTime(SATURATE, 10, 'idmt')!);
    expect(opTime(8, 10, 'inverse')!).toBeLessThan(opTime(8, 10, 'idmt')!);
    expect(opTime(2, 10, 'definite')).toBeCloseTo(opTime(9, 10, 'definite')!);
  });
});
describe('원판', () => {
  it('셰이딩 코일이 없는 쪽에서 있는 쪽으로 돈다', () => {
    // 앞(+z)의 자극: 왼쪽에 민짜, 오른쪽에 셰이딩 코일 → 위에서 볼 때 반시계
    expect(driveSense([-0.2, 1.5], [0.2, 1.5])).toBe(1);
    expect(driveSense([0.2, 1.5], [-0.2, 1.5])).toBe(-1);
    // 민짜 쪽 자속이 먼저 최댓값이 된다
    expect(poleFlux(Math.PI / 2).plain).toBeGreaterThan(poleFlux(Math.PI / 2).shaded);
  });
  it('동작 시간에 접점까지 가고 그 뒤에 멈춘다', () => {
    expect(travel(0, 3, 10)).toBe(0);
    expect(travel(1.5, 3, 10)).toBeCloseTo(FULL_TRAVEL / 2);
    expect(travel(9, 3, 10)).toBeCloseTo(FULL_TRAVEL);
    expect(travel(9, 3, 5)).toBeCloseTo(FULL_TRAVEL / 2);
    expect(travel(9, 0.8, 10)).toBe(0);
    expect(closed(2.9, 3, 10)).toBe(false);
    expect(closed(3, 3, 10)).toBe(true);
  });
});
describe('고장에서 차단까지', () => {
  it('부하전류는 탭보다 작고 고장전류는 5배다', () => {
    expect(multiple(PATH.load, PATH.ratio, PATH.tap)).toBeLessThan(1);
    expect(multiple(PATH.fault, PATH.ratio, PATH.tap)).toBe(5);
  });
  it('차단기가 열리면 전류도 접점도 트립코일도 남지 않는다', () => {
    for (let t = 0; t <= SPAN; t += 0.01) {
      const s = pathState(t);
      if (s.open) expect([s.i1, s.i2, s.contact, s.coil]).toEqual([0, 0, false, false]);
      else expect(s.i1).toBeGreaterThan(0);
      expect(s.coil).toBe(s.contact);
    }
    expect(pathState(FAULT_AT + 1.01).contact).toBe(true);
    expect(pathState(FAULT_AT + 1 + BREAKER).open).toBe(true);
  });
});
describe('변류기 2차', () => {
  it('열면 자속이 포화하고 전압이 뾰족해진다', () => {
    const peak = (open: boolean, f: 'flux' | 'volt') => Math.max(...Array.from({ length: 721 }, (_, i) => Math.abs(ctWave((i * Math.PI) / 360, open)[f])));
    expect(peak(false, 'flux')).toBeLessThan(0.1);
    expect(peak(true, 'flux')).toBeCloseTo(1, 3);
    expect(peak(true, 'volt') / peak(false, 'volt')).toBeGreaterThan(50);
    // 전압은 자속의 변화율이다
    for (const open of [true, false]) for (const a of [0.05, 1, 3.1, 4]) expect((ctWave(a + 1e-6, open).flux - ctWave(a - 1e-6, open).flux) / 2e-6).toBeCloseTo(ctWave(a, open).volt, 4);
  });
});
describe('화면의 때', () => {
  it('접점이 닫혀 있는 0.1초를 화면에서 3초로 보이고 때는 거꾸로 가지 않는다', () => {
    const screen = (t: number) => { let q = 0; while (warp(q, PATH_KNOTS) < t - 1e-9) q += 0.0001; return q * PATH_PERIOD; };
    expect(screen(FAULT_AT + 1 + BREAKER) - screen(FAULT_AT + 1)).toBeCloseTo(3, 1);
    expect(warp(0, PATH_KNOTS)).toBe(0);
    expect(warp(1, PATH_KNOTS)).toBeCloseTo(SPAN);
    for (let q = 0.01; q <= 1; q += 0.01) expect(warp(q, PATH_KNOTS)).toBeGreaterThan(warp(q - 0.01, PATH_KNOTS));
  });
});
describe('3D 의 화살표와 고리', () => {
  it('자속은 전류에, 전자력은 전류의 제곱에 비례하고 포화 위에서는 같다', () => {
    expect(fluxLen(0.8) / fluxLen(5)).toBeCloseTo(0.16);
    expect(forceLen(3) / forceLen(5)).toBeCloseTo(9 / 25);
    expect(forceLen(1.1) / forceLen(5)).toBeCloseTo(0.22 ** 2);
    expect(forceLen(8)).toBe(forceLen(5));
  });
  it('고리마다 자기 자극의 자속을 둘러싸고, 다른 자극 밑을 지난다', () => {
    for (const [own, other] of [[POLES.plain, POLES.shaded], [POLES.shaded, POLES.plain]]) {
      expect(inEddy(own, own)).toBe(true);
      expect(inEddy(own, other)).toBe(false);
      // 고리의 가장자리가 다른 자극(한 변 0.36) 안을 지난다
      expect(Math.abs(Math.abs(other[0] - own[0]) - EDDY.rx)).toBeLessThan(0.18);
      // 원판(반지름 1.55)을 넘지 않는다
      for (let a = 0; a < 6.3; a += 0.05) expect(Math.hypot(own[0] + EDDY.rx * Math.cos(a), own[1] + EDDY.rz * Math.sin(a))).toBeLessThan(1.56);
    }
  });
});

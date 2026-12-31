import { describe, expect, it } from 'vitest';
import { withstandTest } from '../../../visuals/math/kec';
import { floorEdge, leakLimit, minResistance, ratedCurrent, testVoltage } from './insulation.math';

describe('절연내력 시험전압', () => {
  it('7 kV 는 이하라서 1.5배, 넘으면 1.25배와 최저 10.5 kV', () => {
    expect(testVoltage('line', 7000).value).toBe(10500);
    expect(testVoltage('line', 7001)).toMatchObject({ k: 1.25, value: 10500, byFloor: true });
    expect(testVoltage('line', 8400)).toMatchObject({ value: 10500, byFloor: false });
    expect(floorEdge(1.25, 10500)).toBeCloseTo(8400);
  });
  it('고압 전로에는 최저값이 없고, 저압도 시험하는 회전기·변압기·기구·모듈에는 500 V 가 있다', () => {
    expect(testVoltage('line', 3300)).toMatchObject({ value: 4950, floor: 0, byFloor: false });
    for (const t of ['machine', 'transformer', 'apparatus', 'cellDC', 'cellAC'] as const) expect(testVoltage(t, 220).value, t).toBe(500);
    expect(testVoltage('cellAC', 600).value).toBe(600);
    expect(testVoltage('cellDC', 600).value).toBe(900);
  });
  it('25 kV 이하 다중접지식은 0.92배이고 25 kV 를 넘으면 그 줄이 아니다', () => {
    expect(testVoltage('line', 22900, 'multi').value).toBe(21068);
    expect(testVoltage('line', 25000, 'multi').k).toBe(0.92);
    expect(testVoltage('line', 25001, 'multi').k).toBe(1.25);
    expect(testVoltage('transformer', 6900, 'multi').k).toBe(0.92);
    expect(testVoltage('line', 6900, 'multi').k).toBe(1.5);
  });
  it('60 kV 를 넘으면 접지 방식으로 갈린다', () => {
    expect(testVoltage('line', 60000, 'grounded').value).toBe(75000);
    expect(testVoltage('line', 61000, 'grounded')).toMatchObject({ value: 75000, byFloor: true });
    expect(testVoltage('line', 69000, 'grounded')).toMatchObject({ value: 75900, byFloor: false });
    expect(testVoltage('line', 66000, 'none').value).toBe(82500);
    expect(testVoltage('line', 154000, 'direct').value).toBe(110880);
    expect(testVoltage('line', 170000, 'station').k).toBe(0.72);
    expect(testVoltage('line', 345000, 'station').value).toBe(220800);
  });
  it('기구의 표는 0.72배를 170 kV 초과로 적는다', () => {
    expect(testVoltage('apparatus', 154000, 'direct').k).toBe(1.1);
    expect(testVoltage('apparatus', 345000, 'direct').k).toBe(0.72);
  });
  it('전로의 셈은 카드의 도해와 같다', () => {
    for (const [kv, g] of [[6.9, 'none'], [22.9, 'multi'], [22.9, 'none'], [66, 'none'], [66, 'grounded'], [154, 'direct'], [345, 'station']] as const) {
      const card = withstandTest(kv, g === 'station' ? 'directStation' : g);
      expect(testVoltage('line', kv * 1000, g).value).toBeCloseTo(card.value * 1000, 3);
    }
  });
});

describe('누설전류', () => {
  it('최대공급전류의 1/2,000', () => {
    expect(leakLimit(100)).toBe(0.05);
    expect(minResistance(220, 100)).toBeCloseTo(4400);
    expect(leakLimit(2)).toBe(0.001);
    expect(ratedCurrent(22, 220)).toBeCloseTo(100);
  });
});

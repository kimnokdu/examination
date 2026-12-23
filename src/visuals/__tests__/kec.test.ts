import { describe, it, expect } from 'vitest';
import { nextStandardSize, peMinSize, poleDepth, voltageClassOf, WITHSTAND, withstandTest } from '../math/kec';

describe('전압의 구분 (KEC 111.1)', () => {
  it.each([
    ['ac', 1000, '저압'], ['ac', 1001, '고압'], ['ac', 7000, '고압'], ['ac', 7001, '특고압'],
    ['dc', 1500, '저압'], ['dc', 1501, '고압'], ['dc', 7000, '고압'], ['dc', 22900, '특고압'],
  ] as const)('%s %s V → %s', (kind, v, cls) => {
    expect(voltageClassOf(kind, v)).toBe(cls);
  });
});

describe('보호도체 최소 단면적 (KEC 142.3.2)', () => {
  it.each([[10, 10], [16, 16], [25, 16], [35, 16], [50, 25], [70, 35], [95, 47.5], [120, 60]])('선도체 %s → %s mm²', (s, pe) => {
    expect(peMinSize(s)).toBe(pe);
  });
  it('계산값이 규격에 없으면 바로 위 규격', () => {
    expect([25, 35, 47.5, 60].map(nextStandardSize)).toEqual([25, 35, 50, 70]);
  });
});

describe('절연내력 시험전압 (KEC 132)', () => {
  it.each([
    [6.9, 'none', 'upTo7', 10.35], [22.9, 'multi', 'multi', 21.068], [22.9, 'none', 'upTo60', 28.625], [66, 'none', 'over60', 82.5],
    [154, 'grounded', 'over60Grounded', 169.4], [154, 'direct', 'over60Direct', 110.88],
    [345, 'directStation', 'station170', 220.8], [345, 'direct', 'over60Direct', 248.4],
  ] as const)('%s kV %s → %s, %s kV', (kv, g, row, value) => {
    const t = withstandTest(kv, g);
    expect(t.row).toBe(row);
    expect(t.value).toBeCloseTo(value, 9);
    expect(t.byMin).toBe(false);
  });
  it('배수를 곱한 값이 최저 시험전압보다 작으면 최저값', () => {
    expect(withstandTest(7.5, 'none')).toEqual({ row: 'upTo60', value: 10.5, byMin: true });
    expect(withstandTest(66, 'grounded')).toEqual({ row: 'over60Grounded', value: 75, byMin: true });
  });
  it('7 kV 이하 전로에는 최저 시험전압이 없다 (500 V 는 회전기·변압기·기구를 시험할 때의 조건)', () => {
    const t = withstandTest(0.3, 'none');
    expect(t.value).toBeCloseTo(0.45, 9);
    expect(t.byMin).toBe(false);
  });
  it.each([
    [7, 'none', 'upTo7'], [25, 'multi', 'multi'], [25.8, 'multi', 'upTo60'], [60, 'none', 'upTo60'], [154, 'directStation', 'over60Direct'], [170, 'directStation', 'over60Direct'],
  ] as const)('경계 %s kV %s → %s', (kv, g, row) => expect(withstandTest(kv, g).row).toBe(row));
  it('표는 배수가 큰 것부터 적혀 있다', () => {
    const k = Object.values(WITHSTAND).map((r) => r.k);
    expect(k).toEqual([...k].sort((a, b) => b - a));
  });
});

describe('전주 매설 깊이 (KEC 331.7)', () => {
  it.each([
    [12, 'light', 2], [15, 'light', 2.5], [16, 'light', 2.5], [18, 'light', 2.8], [20, 'light', 2.8],
    [15, 'heavy', 2.8], [16, 'heavy', 2.8], [20, 'heavy', 2.8],
  ] as const)('전장 %s m, %s → %s m', (len, load, d) => {
    expect(poleDepth(len, load)).toBeCloseTo(d, 9);
  });
  it('14 m, 6.8 kN 초과 → 14/6 + 0.3', () => expect(poleDepth(14, 'heavy')).toBeCloseTo(2.633, 3));
  it('정해진 구간 밖은 null', () => {
    expect(poleDepth(12, 'heavy')).toBeNull();
    expect(poleDepth(13, 'heavy')).toBeNull();
    expect(poleDepth(21, 'light')).toBeNull();
  });
});

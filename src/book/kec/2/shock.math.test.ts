import { describe, expect, it } from 'vitest';
import { U0 } from './fault.math';
import { band, LEAK, LOAD, MAX_TIME, trip, TYPES, zct } from './shock.math';

describe('최대차단시간(표 211.2-1)', () => {
  it('구간의 경계는 "초과"와 "이하"다', () => {
    expect([50, 51, 120, 121, 230, 231, 400, 401].map(band)).toEqual([-1, 0, 0, 1, 1, 2, 2, 3]);
    expect(MAX_TIME.TN.ac.at(band(U0))).toBe(0.4);
    expect(MAX_TIME.TT.ac.at(band(U0))).toBe(0.2);
  });
  it('교류는 전압이 높을수록 짧고, TT 는 TN 보다 짧다', () => {
    for (const s of ['TN', 'TT'] as const) MAX_TIME[s].ac.forEach((t, i) => i && expect(t).toBeLessThan(MAX_TIME[s].ac[i - 1]));
    MAX_TIME.TT.ac.forEach((t, i) => expect(t).toBeLessThan(MAX_TIME.TN.ac[i]));
  });
});

describe('Z_s × I_a ≤ U0', () => {
  it('2-1 의 고장 고리 0.4 Ω은 550 A 라 모든 형이 끊는다', () => {
    for (const c of TYPES) expect(trip(c, 0.4).ok).toBe(true);
    expect(trip('C', 0.4).current).toBeCloseTo(550);
  });
  it('한계의 임피던스', () => {
    expect(trip('B', 1).zMax).toBeCloseTo(2.75);
    expect(trip('C', 1).zMax).toBeCloseTo(1.375);
    expect(trip('D', 1).zMax).toBeCloseTo(0.6875);
    expect(trip('B', 0.05 * 55).ok).toBe(true); // 같으면 만족
    expect(trip('C', 1.4).ok).toBe(false);
  });
  it('조건과 전류의 비교가 같은 말이다', () => {
    for (const c of TYPES) for (let z = 0.4; z <= 3.001; z += 0.05) { const t = trip(c, z); expect(t.ok).toBe(t.current >= t.ia - 1e-6); }
  });
});

describe('영상변류기', () => {
  it('정상이면 두 전류가 늘 같아 합이 0', () => {
    for (let q = 0; q < 0.4; q += 0.013) expect(zct(q, 'ground').residual).toBe(0);
  });
  it('대지로 새면 L 이 누설만큼 크고, 끊긴 뒤에는 모두 0', () => {
    const a = zct(0.45, 'ground');
    expect(a.rmsL - a.rmsN).toBeCloseTo(LEAK);
    expect(a.residual).toBeCloseTo(a.iL - a.iN);
    const b = zct(0.9, 'ground');
    expect([b.open, b.rmsL, b.rmsN, Math.abs(b.iL)]).toEqual([true, 0, 0, 0]);
  });
  it('두 선에 함께 닿으면 전류가 늘어도 합은 0 이라 끊지 않는다', () => {
    for (let q = 0.4; q < 1; q += 0.013) { const s = zct(q, 'both'); expect([s.open, s.residual]).toEqual([false, 0]); expect(s.rmsL).toBeCloseTo(LOAD + LEAK); }
  });
});

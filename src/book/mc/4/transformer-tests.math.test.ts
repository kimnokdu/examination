import { describe, expect, it } from 'vitest';
import { R1, R2, RATED, exciting, openTest, series, shortTest } from './transformer-tests.math';

describe('변압기 시험', () => {
  it('무부하시험의 상수는 전압과 상관없고 입력은 전압의 제곱을 따른다', () => {
    expect(exciting(openTest(0.5)).g).toBeCloseTo(exciting(openTest(1)).g, 12);
    expect(openTest(0.5).w).toBeCloseTo(openTest(1).w / 4, 12);
    const { y, g, b } = exciting(openTest(1));
    expect([y, g]).toEqual([0.005, 0.0025]);
    expect(Math.hypot(g, b)).toBeCloseTo(y, 12);
  });
  it('단락시험의 %저항강하는 정격 동손 ÷ 정격용량이다', () => {
    const s = series(shortTest(1));
    expect(s.p).toBeCloseTo((shortTest(1).w / RATED.va) * 100, 12);
    expect(s.pZ).toBeCloseTo((shortTest(1).v / RATED.v1) * 100, 12);
    expect(series(shortTest(0.4)).r).toBeCloseTo(s.r, 12);
  });
  it('교류로 잰 저항은 직류로 잰 합보다 조금 크다(표유부하손)', () => {
    const dc = R1 + (RATED.v1 / RATED.v2) ** 2 * R2;
    expect(series(shortTest(1)).r).toBeGreaterThan(dc);
    expect(series(shortTest(1)).r).toBeLessThan(dc * 1.15);
  });
});

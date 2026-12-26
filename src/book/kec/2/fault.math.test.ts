import { describe, expect, it } from 'vitest';
import { BREAKER, R_LINE, R_PE, R_SOURCE, R_Z, RCD, solve, SYSTEMS, U0 } from './fault.math';

describe('계통접지의 고장전류', () => {
  it('정상일 때는 고장전류가 없고 TN-C 만 외함에 PEN 의 전압강하가 걸린다', () => {
    for (const s of SYSTEMS) {
      const r = solve(s, 'normal', 100);
      expect(r.fault).toBe(0);
      expect(r.load).toBeCloseTo(10, 6);
      expect(r.touch).toBeCloseTo(s === 'TN-C' ? 2 : 0, 6);
      expect(r.residual).toBe(0);
    }
  });
  it('TN: 도체만으로 돌아 수백 A, 외함은 상전압의 절반', () => {
    for (const s of ['TN-S', 'TN-C', 'TN-C-S'] as const) {
      const r = solve(s, 'fault', 100);
      expect(r.fault).toBeCloseTo(U0 / (R_LINE + R_PE), 6);
      expect(r.fault).toBeCloseTo(550, 6);
      expect(r.touch).toBeCloseTo(110, 6);
      expect(r.fault).toBeGreaterThan(BREAKER.instant);
    }
    expect(solve('TN-C', 'fault', 100).residual).toBe(0);
    expect(solve('TN-S', 'fault', 100).residual).toBeCloseTo(550, 6);
  });
  it('TT: 두 접지저항이 전류를 정하고 외함 전압과 전원 접지의 전압, 선의 강하를 더하면 상전압', () => {
    for (let ra = 10; ra <= 100; ra += 10) {
      const r = solve('TT', 'fault', ra);
      expect(r.touch + r.fault * (R_SOURCE + R_LINE)).toBeCloseTo(U0, 6);
      expect(r.fault).toBeLessThan(BREAKER.instant);
      expect(r.residual).toBeGreaterThan(RCD);
    }
    expect(solve('TT', 'fault', 100).fault).toBeCloseTo(2, 1);
  });
  it('IT: 첫 고장은 작고 두 번째 고장은 TN 처럼 크다', () => {
    const one = solve('IT', 'fault', 100);
    expect(one.fault).toBeCloseTo(0.1, 3);
    expect(one.touch).toBeCloseTo(10, 2);
    expect(one.touch + one.fault * (R_Z + R_LINE)).toBeCloseTo(U0, 6);
    const two = solve('IT', 'second', 100);
    expect(two.fault).toBeCloseTo(U0 / (2 * R_LINE + R_PE), 0);
    expect(two.fault).toBeGreaterThan(BREAKER.instant);
    expect(two.residual).toBeLessThan(one.fault * 2);
    // KCL: 나란한 두 길의 전류를 더하면 선도체의 전류
    const leak = two.touch / 100;
    expect(leak * (100 + R_Z)).toBeCloseTo((two.fault - leak) * (R_PE + R_LINE), 6);
  });
});

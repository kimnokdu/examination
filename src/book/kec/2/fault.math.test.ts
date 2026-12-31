import { describe, expect, it } from 'vitest';
import { BREAKER, R_LINE, R_PE, R_SOURCE, R_SPLIT_PEN, R_Z, RCD, solve, SYSTEMS, U0 } from './fault.math';

describe('계통접지의 고장전류', () => {
  it('정상일 때는 고장전류가 없고 PEN 을 쓰는 곳의 전압강하만 외함에 걸린다', () => {
    for (const s of SYSTEMS) {
      const r = solve(s, 'normal', 100);
      expect(r.fault).toBe(0);
      expect(r.load).toBeCloseTo(10, 6);
      expect(r.touch).toBeCloseTo(s === 'TN-C' ? 2 : s === 'TN-C-S' ? 1 : 0, 6);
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
  it('IT 첫 고장: 30 mA 보다 작아 누전차단기가 열지 않고, 두 외함은 같은 전압', () => {
    for (let ra = 10; ra <= 100; ra += 10) {
      const one = solve('IT', 'fault', ra);
      expect(one.fault).toBeCloseTo(0.01, 4);
      expect(one.residual).toBeLessThan(RCD);
      expect(one.touch + one.fault * (R_Z + R_LINE)).toBeCloseTo(U0, 6);
      expect(one.touch2).toBeCloseTo(one.touch, 9);
      expect(one.between).toBe(0);
    }
    expect(solve('IT', 'fault', 100).touch).toBeCloseTo(1, 2);
  });
  it('IT 두 번째 고장: TN 처럼 크고, 외함 2 와 두 외함 사이에 보호도체의 전압강하가 걸린다', () => {
    const two = solve('IT', 'second', 100);
    expect(two.fault).toBeCloseTo(U0 / (2 * R_LINE + R_PE), 0);
    expect(two.fault).toBeGreaterThan(BREAKER.instant);
    expect(two.touch).toBeCloseTo(0.67, 2);
    expect(two.touch2).toBeCloseTo(72.7, 1);
    expect(two.between).toBeCloseTo(73.3, 1);
    expect(two.residual).toBeLessThan(RCD);
    // 외함 2 에서 중성선을 따라 전원까지 내려가도 같은 값이다
    const leak = two.touch / 100;
    const caseToSource = (two.fault - leak) * R_LINE;
    expect(two.touch2).toBeCloseTo(leak * R_Z - caseToSource, 6);
    // KCL: 나란한 두 길의 전압이 같다
    expect(leak * (100 + R_Z)).toBeCloseTo((two.fault - leak) * (R_PE + R_LINE), 6);
  });
  it('TN-C-S 의 PEN 구간은 되돌아오는 선의 절반', () => {
    expect(R_SPLIT_PEN).toBe(R_PE / 2);
  });
});

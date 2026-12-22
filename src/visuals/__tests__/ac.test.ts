import { describe, it, expect } from 'vitest';
import { bestLoadRatio, closedLoopGain, lineGroundFault, loadPowerRatio, twoWattmeter } from '../math/ac';

describe('최대전력 전달', () => {
  it('리액턴스가 0 이면 R_L = R 에서 1', () => {
    expect(loadPowerRatio(1, 0)).toBe(1);
    expect(loadPowerRatio(0.5, 0)).toBeLessThan(1);
    expect(loadPowerRatio(2, 0)).toBeCloseTo(loadPowerRatio(0.5, 0), 12);
  });
  it('리액턴스가 남으면 최적 R_L 이 커지고 최대값은 1 보다 작다', () => {
    const best = bestLoadRatio(2);
    expect(best).toBeCloseTo(Math.sqrt(5), 12);
    expect(loadPowerRatio(best, 2)).toBeCloseTo(0.618, 3);
    for (const r of [best - 0.1, best + 0.1]) expect(loadPowerRatio(r, 2)).toBeLessThan(loadPowerRatio(best, 2));
  });
});

describe('2전력계법', () => {
  it('500 W, 300 W → P 800, Q 346, cosθ 0.918', () => {
    const { P, Q, S, pf } = twoWattmeter(500, 300);
    expect(P).toBe(800);
    expect(Q).toBeCloseTo(346.41, 2);
    expect(S).toBeCloseTo(Math.hypot(800, 346.41), 2);
    expect(pf).toBeCloseTo(0.918, 3);
  });
  it('한쪽이 0 이면 cosθ = 0.5, 둘 다 0 이면 0', () => {
    expect(twoWattmeter(400, 0).pf).toBeCloseTo(0.5, 12);
    expect(twoWattmeter(0, 0).pf).toBe(0);
  });
});

describe('1선 지락', () => {
  it('I0 = E/(Z0+Z1+Z2), Ig = 3I0', () => {
    const { i0, ig } = lineGroundFault(0.1, 0.2, 0.2);
    expect(i0).toBeCloseTo(2, 12);
    expect(ig).toBeCloseTo(6, 12);
  });
});

describe('폐루프 이득', () => {
  it('부궤환 G/(1+GH)', () => expect(closedLoopGain(10, 1)).toBeCloseTo(10 / 11, 12));
  it('정궤환은 GH < 1 일 때만 값이 있다', () => {
    expect(closedLoopGain(10, 0.05, true)).toBeCloseTo(20, 9);
    expect(closedLoopGain(10, 0.1, true)).toBeNull();
    expect(closedLoopGain(10, 1, true)).toBeNull();
  });
});

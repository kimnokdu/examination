import { describe, expect, it } from 'vitest';
import { heads, HEAD, outputs, pipeHeight, theoryPower, torricelli } from './hydro.math';

describe('수력 1-1', () => {
  it('출력은 유량과 낙차에 비례하고 효율을 차례로 곱한다', () => {
    expect(theoryPower(20, 50)).toBeCloseTo(9800, 6);
    const o = outputs(20, 50, 0.9, 0.95);
    expect(o.turbine).toBeCloseTo(8820, 6);
    expect(o.generator).toBeCloseTo(8379, 6);
  });
  it('어느 자리에서나 세 수두의 합이 같다', () => {
    for (const open of [true, false]) for (let i = 0; i <= 20; i++) {
      const h = heads(i / 20, open);
      expect(h.z + h.p + h.v).toBeCloseTo(HEAD, 9);
      expect(h.p).toBeGreaterThanOrEqual(-1e-9);
    }
  });
  it('노즐 끝에서는 토리첼리의 속도이고 압력수두가 0이다', () => {
    const end = heads(1, true);
    expect(end.speed).toBeCloseTo(torricelli(HEAD), 9);
    expect(end.p).toBeCloseTo(0, 9);
    expect(pipeHeight(1)).toBe(0);
    // 연속의 정리: 관 지름이 2.5배면 속도는 1/6.25
    expect(heads(0.5, true).speed * 6.25).toBeCloseTo(end.speed, 9);
  });
});

import { describe, expect, it } from 'vitest';
import { across, hits } from './boundary.math';

const rad = (v: number) => (v * Math.PI) / 180;

describe('두 유전체의 경계', () => {
  it('접선의 E 와 법선의 D 가 이어지고 tan 의 비가 유전율의 비다', () => {
    for (const t1 of [5, 30, 45, 70]) for (const [a, b] of [[2, 1], [2, 2], [2, 4], [2, 6], [1, 3]]) {
      const { theta2, e, d } = across(t1, a, b);
      expect(e * Math.sin(rad(theta2))).toBeCloseTo(Math.sin(rad(t1)));
      expect(d * Math.cos(rad(theta2))).toBeCloseTo(Math.cos(rad(t1)));
      expect(Math.tan(rad(t1)) / Math.tan(rad(theta2))).toBeCloseTo(a / b);
    }
  });
  it('수직으로 들어가면 꺾이지 않고 D 가 같다', () => {
    const { theta2, e, d } = across(0, 1, 5);
    expect(theta2).toBe(0);
    expect(e).toBeCloseTo(1 / 5);
    expect(d).toBeCloseTo(1);
  });
  it('선이 닿는 자리는 x0 을 지나고, 간격이 세 배면 셋에 하나가 겹친다', () => {
    const top = hits(100, 30, 0, 270);
    const bottom = hits(100, 90, 0, 270);
    expect(top).toContain(100);
    expect(bottom.every((x) => top.includes(x))).toBe(true);
    expect(top.length).toBe(9);
    expect(bottom).toEqual([10, 100, 190]);
  });
});

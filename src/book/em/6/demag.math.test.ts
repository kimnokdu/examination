import { describe, expect, it } from 'vitest';
import { demagFactor, inside } from './demag.math';

describe('감자율', () => {
  it('구는 1/3, 긴 막대는 0, 납작한 판은 1 에 가까워진다', () => {
    expect(demagFactor(1)).toBeCloseTo(1 / 3, 12);
    expect(demagFactor(1.001)).toBeCloseTo(1 / 3, 3);
    expect(demagFactor(0.999)).toBeCloseTo(1 / 3, 3);
    expect(demagFactor(1000)).toBeLessThan(1e-4);
    expect(demagFactor(0.001)).toBeGreaterThan(0.998);
  });
  it('세 축의 합이 1 이다: 가로 두 축의 값을 타원체 적분으로 따로 셈한다', () => {
    // 반축 1, 1(가로), m(자계 방향)인 타원체의 가로축 감자율
    const across = (m: number) => {
      const n = 20000;
      let s = 0;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const t = u / (1 - u);
        s += 1 / ((t + 1) ** 2 * Math.sqrt(t + m * m)) / (1 - u) ** 2 / n;
      }
      return (m * s) / 2;
    };
    for (const m of [0.2, 1, 5]) expect(demagFactor(m) + 2 * across(m)).toBeCloseTo(1, 3);
  });
  it('속의 자계는 외부 자계에서 감자력을 뺀 것이다', () => {
    const { h, back, j } = inside(1 / 3, 301);
    expect(h).toBeCloseTo(1 / 101, 12);
    expect(h + back).toBeCloseTo(1, 12);
    expect(back).toBeCloseTo((1 / 3) * j, 12);
    expect(inside(0, 1000).h).toBe(1);
    expect(inside(0.5, 1).h).toBe(1);
  });
});

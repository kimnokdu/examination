import { describe, expect, it } from 'vitest';
import { threeWire, V } from './neutral-break.math';

describe('단상 3선식 중성선', () => {
  it('이어져 있으면 부하가 달라도 둘 다 100 V 이고 중성선에 차가 흐른다', () => {
    const s = threeWire(2, 0.5, false, false);
    expect([s.v1, s.v2, s.i1, s.i2, s.neutral]).toEqual([V, V, 20, 5, 15]);
  });
  it('끊어지면 가벼운 부하의 전압이 오른다. 전압은 저항에 비례한다', () => {
    const s = threeWire(2, 0.5, true, false);
    expect(s.v1).toBeCloseTo(40, 10);
    expect(s.v2).toBeCloseTo(160, 10);
    expect(s.i1).toBeCloseTo(s.i2, 10);
    expect(s.v2 / s.v1).toBeCloseTo(s.r2 / s.r1, 10);
  });
  it('부하가 같으면 끊어져도 100 V', () => {
    expect(threeWire(1, 1, true, false).v1).toBeCloseTo(V, 10);
  });
  it('밸런서가 있으면 끊어져도 100 V 이고 전류의 법칙이 맞는다', () => {
    const s = threeWire(2, 0.5, true, true);
    expect([s.v1, s.v2]).toEqual([V, V]);
    expect(s.outer[0]).toBeCloseTo(12.5, 10);
    // 위 바깥선 = 위 부하 전류 − 밸런서가 보태는 전류
    expect(s.outer[0]).toBeCloseTo(s.i1 - s.balance, 10);
    expect(s.outer[1]).toBeCloseTo(s.i2 + s.balance, 10);
  });
  it('어느 상태에서나 세 마디의 전류가 맞는다', () => {
    for (const broken of [false, true]) for (const bal of [false, true]) for (const [p1, p2] of [[2, 0.5], [0.5, 2], [1, 1]]) {
      const s = threeWire(p1, p2, broken, bal);
      // 위 마디, 가운데 마디(두 부하의 차 = 중성선 + 두 권선), 아래 마디
      expect(s.outer[0] + s.balance).toBeCloseTo(s.i1, 10);
      expect(s.i1 - s.i2).toBeCloseTo(s.neutral + 2 * s.balance, 10);
      expect(s.i2 + s.balance).toBeCloseTo(s.outer[1], 10);
    }
  });
});

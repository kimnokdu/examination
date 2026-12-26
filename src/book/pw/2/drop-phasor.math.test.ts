import { describe, expect, it } from 'vitest';
import { ER, growth, K, ORIGIN, points } from './drop-phasor.math';

describe('전압강하 벡터도', () => {
  it('원점에서 E_s 의 끝까지의 길이가 송전단 전압이다', () => {
    for (const theta of [-60, -20, 0, 37, 60]) for (const I of [0, 50, 100, 150]) {
      const p = points(I, theta);
      expect(Math.hypot(p.es[0] - ORIGIN[0], p.es[1] - ORIGIN[1]) / K).toBeCloseTo(p.Es, 6);
    }
  });
  it('리액턴스 강하는 저항 강하에 수직이다', () => {
    const p = points(100, 37);
    const a = [p.ir[0] - p.er[0], p.ir[1] - p.er[1]];
    const b = [p.es[0] - p.ir[0], p.es[1] - p.ir[1]];
    expect(a[0] * b[0] + a[1] * b[1]).toBeCloseTo(0, 8);
    expect(Math.hypot(b[0], b[1]) / Math.hypot(a[0], a[1])).toBeCloseTo(2, 8);
  });
  it('θ 가 양이면 전류(IR 의 방향)가 아래로 처진다', () => expect(points(100, 37).ir[1]).toBeGreaterThan(ORIGIN[1]));
  it('진상이 크면 송전단이 수전단보다 낮다', () => expect(points(100, -60).Es).toBeLessThan(ER));
  it('차례로 자라서 끝에는 모두 다 그려진다', () => {
    expect(growth(0)).toEqual([0, 0, 0, 0, 0]);
    expect(growth(0.8)).toEqual([1, 1, 1, 1, 1]);
  });
});

import { describe, expect, it } from 'vitest';
import { ATTACH_A, ATTACH_B, FROM, HOUSE, HOUSES, INLET_A, INLET_B, isShared, wires } from './premises.math';

describe('인입선의 길', () => {
  it('가공인입선은 지지물에서 붙임점까지 다른 지지물 없이 간다', () => {
    const { drop } = wires(false);
    expect(drop).toEqual([FROM, ATTACH_A]);
  });
  it('갈라진 전선은 A 의 인입선에서 시작해 B 의 인입구에 닿는다', () => {
    for (const mid of [false, true]) {
      const { shared } = wires(mid);
      expect(shared[0]).toEqual(ATTACH_A);
      expect(shared).toContainEqual(ATTACH_B);
      expect(shared.at(-1)).toEqual(INLET_B);
    }
  });
  it('인입구는 벽에 붙고, 내려오는 전선은 집을 뚫지 않는다', () => {
    for (const inlet of [INLET_A, INLET_B]) expect(Math.abs(inlet[2] - HOUSE.front)).toBeLessThanOrEqual(0.06);
    for (let t = 0; t <= 1; t += 0.01) {
      const [x, y, z] = [0, 1, 2].map((c) => FROM[c] + (ATTACH_A[c] - FROM[c]) * t);
      if (Math.abs(x - HOUSES[0]) <= HOUSE.w / 2 && y <= HOUSE.h) expect(z - 0.032).toBeGreaterThanOrEqual(HOUSE.front);
    }
  });
  it('지지물을 거치면 이웃 연결 인입선이 아니다', () => {
    expect(isShared(false)).toBe(true);
    expect(isShared(true)).toBe(false);
  });
});

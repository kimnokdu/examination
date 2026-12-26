import { describe, expect, it } from 'vitest';
import { ATTACH_A, ATTACH_B, FROM, INLET_B, isShared, wires } from './premises.math';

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
  it('지지물을 거치면 이웃 연결 인입선이 아니다', () => {
    expect(isShared(false)).toBe(true);
    expect(isShared(true)).toBe(false);
  });
});

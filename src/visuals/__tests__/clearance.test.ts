import { describe, it, expect } from 'vitest';
import { specialHvHeight } from '../math/clearance';

describe('특고압 가공전선 높이 (KEC 333.7)', () => {
  it('35 kV 이하 5 m', () => expect(specialHvHeight(22.9)).toBe(5));
  it('35 kV 초과 160 kV 이하 6 m, 산지 5 m', () => {
    expect(specialHvHeight(154)).toBe(6);
    expect(specialHvHeight(154, true)).toBe(5);
  });
  it('160 kV 초과는 10 kV 단수마다 0.12 m 가산', () => {
    expect(specialHvHeight(345)).toBeCloseTo(8.28, 6);
    expect(specialHvHeight(345, true)).toBeCloseTo(7.28, 6);
    expect(specialHvHeight(765)).toBeCloseTo(13.32, 6);
  });
});

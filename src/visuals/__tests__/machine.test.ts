import { describe, it, expect } from 'vitest';
import { inductionTorque, maxTorqueSlip, maxTorque } from '../math/machine';

describe('토크-슬립', () => {
  it('최대토크는 s = r2/x 에서 k/(2x)', () => {
    expect(maxTorqueSlip(0.2)).toBeCloseTo(0.2);
    expect(inductionTorque(0.2, 0.2)).toBeCloseTo(maxTorque());
  });
  it('비례추이: r2를 3배 하면 최대토크 슬립 3배, 최대토크 불변, 기동토크 증가', () => {
    expect(maxTorqueSlip(0.6)).toBeCloseTo(0.6);
    expect(inductionTorque(0.6, 0.6)).toBeCloseTo(inductionTorque(0.2, 0.2));
    expect(inductionTorque(1, 0.6)).toBeGreaterThan(inductionTorque(1, 0.2));
  });
  it('동기속도(s=0)에서 토크 0', () => {
    expect(inductionTorque(0, 0.2)).toBe(0);
  });
});

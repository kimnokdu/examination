import { describe, expect, it } from 'vitest';
import { A, bVec, cross, dot, size } from './vec-product.math';

describe('두 벡터의 곱', () => {
  it('내적은 AB cosθ, 외적의 크기는 AB |sinθ|', () => {
    for (let t = 0; t <= 360; t += 15) {
      const b = bVec(1.5, t);
      expect(dot(A, b)).toBeCloseTo(3 * Math.cos((t * Math.PI) / 180));
      expect(size(cross(A, b))).toBeCloseTo(3 * Math.abs(Math.sin((t * Math.PI) / 180)));
    }
  });
  it('외적은 두 벡터에 수직이고, 반 바퀴 안에서는 위(+z), 순서를 바꾸면 거꾸로다', () => {
    const b = bVec(1, 60);
    const c = cross(A, b);
    expect(c[2]).toBeGreaterThan(0);
    expect(dot(c, A)).toBeCloseTo(0);
    expect(dot(c, b)).toBeCloseTo(0);
    expect(cross(b, A)[2]).toBeCloseTo(-c[2]);
  });
});

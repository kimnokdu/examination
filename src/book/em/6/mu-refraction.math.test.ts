import { describe, expect, it } from 'vitest';
import { out } from './mu-refraction.math';

describe('철에서 공기로', () => {
  it('B 의 법선 성분과 H 의 접선 성분이 이어진다', () => {
    for (const ratio of [1, 10, 1000]) for (const t of [0, 30, 60, 85]) {
      const { theta2, b } = out(t, ratio);
      const [a, c] = [(t * Math.PI) / 180, (theta2 * Math.PI) / 180];
      expect(b * Math.cos(c)).toBeCloseTo(Math.cos(a), 12);
      expect(b * Math.sin(c)).toBeCloseTo(Math.sin(a) / ratio, 12);
    }
  });
  it('투자율이 같으면 꺾이지 않고, 크게 다르면 공기 쪽은 거의 수직이다', () => {
    expect(out(50, 1).theta2).toBeCloseTo(50, 10);
    expect(out(50, 1).b).toBeCloseTo(1, 10);
    expect(out(80, 1000).theta2).toBeLessThan(0.4);
    expect(out(0, 1000)).toEqual({ theta2: 0, b: 1 });
  });
});

import { describe, expect, it } from 'vitest';
import { ARC_TIME, PART, TOUCH, state } from './contactor.math';

describe('전자접촉기', () => {
  it('접점이 닿거나 아크가 있을 때만 전류가 흐르고, 아크는 떨어진 직후뿐이다', () => {
    for (let p = 0; p < 1; p += 0.001) {
      const n = state(p);
      expect(n.touch).toBe(n.stroke >= TOUCH);
      expect(n.flows).toBe(n.touch || n.arc);
      if (n.arc) { expect(n.touch).toBe(false); expect(p).toBeGreaterThanOrEqual(PART); expect(p).toBeLessThan(PART + ARC_TIME); }
    }
  });
  it('코일을 넣으면 끝까지 붙고 끊으면 돌아온다', () => {
    expect(state(0).stroke).toBe(0);
    expect(state(0.5)).toMatchObject({ coil: true, stroke: 1, touch: true, arc: false });
    expect(state(0.95)).toMatchObject({ coil: false, stroke: 0, flows: false });
  });
});

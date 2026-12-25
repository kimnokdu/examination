import { describe, expect, it } from 'vitest';
import { arrived, ballField, DOTS, dotAt, inside, onSurface, slab } from './charge-relax.math';

describe('전하가 겉면으로 모이는 과정', () => {
  it('속에 남은 것과 겉면의 것을 더하면 언제나 처음 전하다', () => {
    for (const u of [0, 0.3, 1, 2.5, 6]) expect(inside(u) + onSurface(u)).toBeCloseTo(1, 12);
  });
  it('닿은 점의 수가 1 − e^(−u) 를 따른다', () => {
    for (let u = 0; u <= 6; u += 0.1) expect(Math.abs(arrived(u) - DOTS * onSurface(u))).toBeLessThanOrEqual(0.5 + 1e-9);
    expect(arrived(6)).toBe(DOTS);
  });
  it('점은 도체 밖으로 나가지 않고 끝에는 겉면에 있다', () => {
    for (let i = 0; i < DOTS; i++) {
      for (let u = 0; u <= 6; u += 0.2) expect(Math.hypot(...dotAt(i, u))).toBeLessThanOrEqual(1 + 1e-9);
      expect(Math.hypot(...dotAt(i, 6))).toBeCloseTo(1, 12);
    }
  });
  it('밖의 전계는 그대로이고 속의 전계만 줄어든다', () => {
    expect(ballField(1.5, 0)).toBe(ballField(1.5, 6));
    expect(ballField(0.999999, 0)).toBeCloseTo(1, 5);
    expect(ballField(0.5, 6)).toBeLessThan(0.002);
  });
  it('도체판 속의 전계는 바깥 전계에서 유도 전하의 전계를 뺀 것이다', () => {
    for (const u of [0, 1, 3]) { const s = slab(u); expect(s.outer - s.induced).toBeCloseTo(s.net, 12); }
  });
});

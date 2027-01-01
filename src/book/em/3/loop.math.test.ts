import { describe, expect, it } from 'vitest';
import { EC, drive, flux, remnant } from './loop.math';

describe('전기이력', () => {
  it('전계는 −1과 1 사이를 오간다', () => {
    expect(drive(0)).toEqual({ E: -1, up: true });
    expect(drive(0.5)).toEqual({ E: 1, up: false });
    expect(drive(0.25).E).toBeCloseTo(0, 12);
  });
  it('항전계에서 D 가 0이고, 전계가 0이어도 분극이 남는다', () => {
    expect(flux('ferro', EC, true)).toBeCloseTo(0, 12);
    expect(flux('ferro', -EC, false)).toBeCloseTo(0, 12);
    expect(remnant).toBeGreaterThan(0.9);
    expect(flux('ferro', 0, true)).toBeCloseTo(-remnant, 12);
  });
  it('고리의 끝은 거의 만나고, 보통 유전체는 한 직선이다', () => {
    for (const E of [-1, 1]) expect(Math.abs(flux('ferro', E, true) - flux('ferro', E, false))).toBeLessThan(0.01);
    expect(flux('plain', 0.4, true)).toBe(flux('plain', 0.4, false));
    expect(flux('plain', 0, true)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import { SURGE, surgeLevel, SWING } from './surge.math';

const slope = (u: number) => (surgeLevel(u + 1e-6) - surgeLevel(u - 1e-6)) / 2e-6;

describe('조압수조의 수위 진동', () => {
  it('정상 수위에서 시작해, 수로의 흐름이 들어오며 오른다', () => {
    expect(surgeLevel(0)).toBeCloseTo(-SURGE.drop, 9);
    expect(surgeLevel(1e-9)).toBeCloseTo(-SURGE.drop, 6);
    expect(slope(1e-4)).toBeCloseTo(SURGE.rise, 2);
  });
  it('치수선의 두 끝은 진동이 닿는 가장 낮은 곳과 높은 곳이다', () => {
    for (let u = 0; u <= 7; u += 0.013) {
      expect(surgeLevel(u)).toBeGreaterThanOrEqual(SWING.low - 1e-3);
      expect(surgeLevel(u)).toBeLessThanOrEqual(SWING.high + 1e-3);
    }
    expect(SWING.low).toBeLessThan(-0.4);
    expect(SWING.high).toBeGreaterThan(0.6);
  });
  it('운동 방정식을 따르고 저수지 수위로 잦아든다', () => {
    const h = 1e-4;
    for (const u of [0.5, 1.7, 3.2, 6]) {
      const second = (surgeLevel(u + h) - 2 * surgeLevel(u) + surgeLevel(u - h)) / h ** 2;
      expect(second + 2 * SURGE.beta * slope(u) + SURGE.omega ** 2 * surgeLevel(u)).toBeCloseTo(0, 4);
    }
    expect(Math.abs(surgeLevel(60))).toBeLessThan(1e-3);
  });
});

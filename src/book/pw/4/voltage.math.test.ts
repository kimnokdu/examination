import { expect, it } from 'vitest';
import { PRIMARY, booster, feederVoltage, loadAt, lossRatio } from './voltage.math';

it('승압기의 자기용량과 부하용량', () => {
  const b = booster(PRIMARY, 6600, 220, 50);
  expect(b.E2).toBeCloseTo(6820, 9);
  expect(b.self).toBeCloseTo(11, 9);
  expect(b.load).toBeCloseTo(341, 9);
  expect(b.self / b.load).toBeCloseTo((b.E2 - PRIMARY) / b.E2, 12);
});
it('대책이 없으면 최대 부하에서 끝이 낮고, 고정된 대책은 가벼울 때 높다', () => {
  expect(feederVoltage(1, 1, 'none')).toBe(94);
  expect(feederVoltage(1, 1, 'capacitor')).toBe(100);
  expect(feederVoltage(1, 0.25, 'capacitor')).toBe(106);
  expect(feederVoltage(0, 0.25, 'tap')).toBe(107);
  expect(feederVoltage(1, 1, 'booster')).toBe(99);
  expect(feederVoltage(0.5001, 0.25, 'booster')).toBeLessThan(107);
  expect([loadAt(3), loadAt(15)]).toEqual([0.25, 1]);
});
it('손실은 전압과 역률의 곱의 제곱에 반비례한다', () => {
  expect(lossRatio(1, 0.8)).toBe(1);
  expect(lossRatio(2, 0.8)).toBeCloseTo(0.25, 12);
  expect(lossRatio(1, 1)).toBeCloseTo(0.64, 12);
  expect(lossRatio(2, 1)).toBeCloseTo(0.16, 12);
});

import { expect, it } from 'vitest';
import { tracking, motorCurrent, period } from './motor-angle.math';
import { TAU } from './sync-machine.math';

it('반 바퀴 뒤에도 상차각과 토크가 같다', () => {
  for (const t of [0, period / 2, period]) {
    expect(tracking(t, 30).torque).toBeCloseTo(0.5);
    expect(tracking(t, 90).torque).toBeCloseTo(1);
    expect(tracking(t, 0).rotor).toBeCloseTo(TAU * t / period);
  }
});
it('역률 1에서 최소, 양편에서 전압식과 유효전력이 맞는다', () => {
  for (const p of [0.3, 0.75]) {
    const bottom = Math.hypot(1, p);
    expect(motorCurrent(p, bottom).current).toBeCloseTo(p);
    for (const e of [0.8, 1, 1.25, 1.8]) {
      const { current, pf, lag } = motorCurrent(p, e);
      expect(current * pf).toBeCloseTo(p);
      expect(Math.hypot(1 - lag, p)).toBeCloseTo(e);
      expect(lag * (bottom - e)).toBeGreaterThanOrEqual(0);
    }
  }
});

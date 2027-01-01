import { expect, it } from 'vitest';
import { room, target, heaterNext } from './heating.math';

it('외란 전에는 평형이고 충분히 지나면 보충한 열과 손실이 같다', () => {
  for (const gain of [0, 200]) {
    expect(room(2, gain)).toEqual({ temperature: 20, power: 1000 });
    expect(room(30, gain, 0).temperature).toBe(20);
    const { temperature, power } = room(500, gain);
    expect(temperature).toBe(gain ? 18 : 14);
    expect(power).toBe(100 * (temperature - 10) + 600);
    expect(room(2 + 1000 / (100 + gain), gain).temperature)
      .toBeCloseTo(temperature + (20 - temperature) / Math.E);
  }
});

it('일정한 지령과 예정한 경사, 외부 지령을 구별한다', () => {
  expect([0, 4, 8].map(t => target(1, t))).toEqual([2, 4, 6]);
  for (let i = 0; i <= 100; i++) {
    expect(target(0, i / 10)).toBe(4);
    expect(Math.abs(target(2, i / 10) - 4)).toBeLessThanOrEqual(2.5);
  }
});

it('두 문턱 안에서는 직전 상태를 유지하고 문턱을 지나야 바뀐다', () => {
  for (const on of [true, false]) {
    expect(heaterNext(19, on)).toBe(true);
    expect(heaterNext(20, on)).toBe(on);
    expect(heaterNext(21, on)).toBe(false);
  }
  const run = (temps: number[], on: boolean) => temps.map(v => on = heaterNext(v, on));
  // 켜진 채 올랐다가 문턱을 지나지 않고 내려가면 그대로 켜져 있다.
  expect(run([18, 20, 20.5, 19.5, 21, 20, 19.5, 19, 20], false))
    .toEqual([true, true, true, true, false, false, false, true, true]);
});

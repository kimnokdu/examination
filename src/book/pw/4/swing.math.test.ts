import { expect, it } from 'vitest';
import { areas, deviation, limit, load, power, start, swing } from './swing.math';

it('보상률과 두 평형점', () => {
  expect(power(90, 50)).toBe(2);
  expect(power(150)).toBeCloseTo(power(30));
  expect(Math.sin(limit)).toBeCloseTo(load);
});
it('첫 동요의 에너지와 탈조 판정', () => {
  for (const tc of [0.2, 0.4]) {
    const { clear, a, b } = areas(tc);
    expect(swing(2, tc).lost).toBe(a > b);
    expect(swing(0, tc).angle).toBe(start);
    for (let i = 40; i <= 200; i++) {
      const { angle, speed, lost } = swing(i / 100, tc);
      if (!lost) expect(speed ** 2 / (20 * Math.PI)).toBeCloseTo(a + load * (angle - clear) + Math.cos(angle) - Math.cos(clear), 4);
    }
  }
});
it('감쇠 부호에 따른 한 주기 뒤 진폭', () => {
  for (const d of [-0.3, 0, 0.3]) {
    const period = 2 * Math.PI / Math.sqrt(25 - d * d);
    expect(deviation(0, d)).toBe(1);
    expect(deviation(period, d)).toBeCloseTo(Math.exp(-d * period));
  }
});

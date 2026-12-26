import { expect, it } from 'vitest';
import { FEEDER, PRIMARY, booster, feederVoltage, judge, loadAt, peakVoltage, type Method } from './voltage.math';

it('승압기의 자기용량과 부하용량', () => {
  const b = booster(PRIMARY, 6600, 220, 50);
  expect(b.E2).toBeCloseTo(6820, 9);
  expect(b.self).toBeCloseTo(11, 9);
  expect(b.load).toBeCloseTo(341, 9);
  expect(b.self / b.load).toBeCloseTo((b.E2 - PRIMARY) / b.E2, 12);
});
it('대책이 없으면 최대 부하에서 끝이 낮고, 고정해 둔 대책은 가벼울 때 높다', () => {
  expect(feederVoltage(1, 1, 'none')).toBe(94);
  expect(feederVoltage(1, 1, 'capacitor')).toBe(100);
  expect(feederVoltage(1, 0.25, 'capacitor')).toBe(106);
  expect(feederVoltage(1, 1, 'send')).toBe(98);
  expect(feederVoltage(FEEDER.first, 0.25, 'send')).toBeCloseTo(105.62, 9);
  expect(feederVoltage(1, 1, 'booster')).toBe(99);
  expect([loadAt(3), loadAt(15)]).toEqual([0.25, 1]);
});
it('하루의 여러 시각의 판정', () => {
  const day = (m: Method) => [0, 3, 6, 12, 15, 18].map((h) => judge(loadAt(h), m));
  expect(day('none')).toEqual(['ok', 'ok', 'ok', 'low', 'low', 'low']);
  expect(day('send')).toEqual(['high', 'high', 'high', 'ok', 'ok', 'ok']);
  expect(day('booster')).toEqual(['ok', 'high', 'ok', 'ok', 'ok', 'ok']);
  expect(day('capacitor')).toEqual(['high', 'high', 'high', 'ok', 'ok', 'ok']);
});
it('모든 대책과 시각에서 판정이 적힌 최댓값, 끝 전압과 맞는다', () => {
  for (const m of ['none', 'send', 'booster', 'capacitor'] as const) {
    for (let h = 0; h < 24; h++) {
      const load = loadAt(h);
      const [top, end] = [peakVoltage(load, m), feederVoltage(1, load, m)].map((v) => Number(v.toFixed(1)));
      expect(judge(load, m), `${m} ${h}시`).toBe(top > FEEDER.high ? 'high' : end < FEEDER.low ? 'low' : 'ok');
    }
  }
});
it('부하가 같은 시각은 판정도 같다', () => {
  expect([loadAt(9), loadAt(21)]).toEqual([0.625, 0.625]);
  for (const m of ['none', 'send', 'booster', 'capacitor'] as const) expect(judge(loadAt(9), m)).toBe(judge(loadAt(21), m));
});

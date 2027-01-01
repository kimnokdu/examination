import { expect, it } from 'vitest';
import { buchholz, INSTANT_TIME, LOW_REST, mccb, SHORT_TRIP, thermalTime, tripTime, type Fault, type MccbMode } from './protect.math';

const along = Array.from({ length: 101 }, (_, i) => i / 100);
it('가벼운 고장은 경보만, 센 흐름은 트립만, 기름이 새면 경보 다음에 트립', () => {
  const ever = (f: Fault, k: 'alarm' | 'trip') => along.some((q) => buchholz(f, q)[k]);
  expect([ever('none', 'alarm'), ever('none', 'trip')]).toEqual([false, false]);
  expect([ever('gas', 'alarm'), ever('gas', 'trip')]).toEqual([true, false]);
  expect([ever('surge', 'alarm'), ever('surge', 'trip')]).toEqual([false, true]);
  const first = (k: 'alarm' | 'trip') => along.find((q) => buchholz('leak', q)[k])!;
  expect(first('alarm')).toBeLessThan(first('trip'));
  for (const q of along) expect(buchholz('gas', q).level).toBeGreaterThan(LOW_REST);
});
it('차단기: 과부하는 바이메탈이, 단락은 전자석이 걸쇠를 푼다', () => {
  for (const mode of ['on', 'over', 'short', 'reset'] as MccbMode[]) for (const q of along) {
    const s = mccb(mode, q);
    for (const v of [s.heat, s.magnet, s.latch, s.gap]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1.0001); }
    expect(Math.abs(s.handle)).toBeLessThanOrEqual(1);
    if (s.gap === 1) expect(s.current).toBe(0);
    if (mode === 'over') expect(s.magnet).toBe(0);
    // 접점은 걸쇠가 풀린 뒤에 벌어진다
    if (s.gap > 0 && (mode === 'over' || mode === 'short')) expect(s.latch).toBe(1);
  }
  expect(mccb('over', 0.61).heat).toBeGreaterThan(0.95);
  expect(mccb('short', SHORT_TRIP).heat).toBeLessThan(0.5);
  expect(mccb('short', SHORT_TRIP).magnet).toBe(1);
  expect(mccb('over', 0.99).handle).toBe(0);
  expect(mccb('reset', 0.4).handle).toBe(-1);
});
it('열동 특성은 반한시이고 뜨거울 때 더 빠르다', () => {
  expect(thermalTime(1.1)).toBe(Infinity);
  expect(thermalTime(2)).toBeCloseTo(60.2, 1);
  for (let i = 1.3; i < 9; i += 0.1) { expect(thermalTime(i + 0.1)).toBeLessThan(thermalTime(i)); expect(thermalTime(i, 1)).toBeLessThan(thermalTime(i)); }
  // 전류가 크면 I²t 가 거의 일정하다
  expect((thermalTime(9) * 81) / (thermalTime(6) * 36)).toBeCloseTo(1, 1);
  expect(tripTime(12)).toBe(INSTANT_TIME);
});

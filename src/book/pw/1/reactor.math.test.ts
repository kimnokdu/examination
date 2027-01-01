import { it, expect } from 'vitest';
import { circuits, fuelEnd, lattice, population, remaining } from './reactor.math';

it('세대마다 일정한 비로 바뀌고 반감기마다 절반이 된다', () => {
  for (const k of [0.8, 1, 1.2]) {
    expect(population(k, 0)).toBe(100);
    for (let i = 1; i <= 5; i++) expect(population(k, i) / population(k, i - 1)).toBeCloseTo(k);
  }
  expect(remaining(0)).toBe(100);
  expect(remaining(3)).toBe(12.5);
  expect(remaining(5)).toBe(3.125);
});
it('복수는 증기가 생긴 장치로 돌아오고 가압수형의 일차 계통은 따로 닫힌다', () => {
  for (const pwr of [true, false]) {
    const [steam, feed, primary] = circuits(pwr);
    expect(steam[steam.length - 1]).toEqual(feed[0]);
    expect(feed[feed.length - 1]).toEqual(steam[0]);
    expect(steam[0][0]).toBe(pwr ? -0.36 : -1.85);
    if (pwr) {
      expect(primary[0]).toEqual(primary[primary.length - 1]);
      expect(Math.max(...primary.map((p) => p[0]))).toBeLessThan(steam[0][0]);
    } else expect(primary).toBeUndefined();
  }
});
it('재처리 뒤에도 처분할 폐기물이 있다', () => {
  expect(fuelEnd(true)).toContain('폐기물 처분');
  expect(fuelEnd(false)).toEqual(['직접 처분']);
});
it('가운데 안내관은 비워 두고 연료봉 바깥에 물길을 남긴다', () => {
  expect(lattice.filter((p) => p.guide)).toEqual([{ x: 120, y: 112, guide: true }]);
  for (const a of lattice) for (const b of lattice) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * 25);
});

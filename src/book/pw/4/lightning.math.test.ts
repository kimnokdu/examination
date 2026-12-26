import { expect, it } from 'vitest';
import { ARRESTER, LINE, NORMAL, elementCurrent, elementVoltage, flashesOver, limitVoltage, operating, shieldOf, towerPotential } from './lightning.math';

it('차폐각은 가공지선이 높을수록, 두 가닥일수록 작다', () => {
  expect(shieldOf(1, 5)).toBeCloseTo(45, 9);
  expect(shieldOf(1, 8.66)).toBeCloseTo(30, 2);
  expect(shieldOf(2, 8.66)).toBeCloseTo(13.0, 1);
  for (let h = 4; h < 10; h++) expect(shieldOf(1, h + 1)).toBeLessThan(shieldOf(1, h));
});
it('접지저항이 크면 역섬락이 나고 매설지선으로 낮추면 나지 않는다', () => {
  expect([towerPotential(false), towerPotential(true)]).toEqual([1200, 300]);
  expect([flashesOver(false), flashesOver(true)]).toEqual([true, false]);
});
it('제한전압의 식은 그 점의 전류의 합이 0인 것과 같다', () => {
  const [ei, ia, z1, z2] = [600, 2, 400, 1600];
  const e = limitVoltage(ei, ia, z1, z2);
  expect(ei / z1 - (e - ei) / z1).toBeCloseTo(ia + e / z2, 12);
  expect(limitVoltage(800, 1.5, 400)).toBe(1000);
});
it('비직선 저항은 침입파가 3배가 되어도 전압이 조금만 오르고, 평소에는 거의 통하지 않는다', () => {
  for (const ei of [300, 600, 900]) {
    for (const kind of ['zno', 'linear'] as const) {
      const { v, i } = operating(ei, kind);
      expect(v).toBeCloseTo(2 * ei - LINE * i, 9);
      expect(elementVoltage(i, kind)).toBeCloseTo(v, 3);
    }
  }
  expect(operating(900, 'zno').v / operating(300, 'zno').v).toBeLessThan(1.12);
  expect(operating(900, 'linear').v / operating(300, 'linear').v).toBeCloseTo(3, 6);
  expect(elementCurrent(NORMAL, 'zno')).toBeLessThan(1e-9);
  expect(elementCurrent(NORMAL, 'linear')).toBeCloseTo(1.26, 2);
  expect(ARRESTER.v).toBeGreaterThan(NORMAL);
});

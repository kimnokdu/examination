import { expect, it } from 'vitest';
import { mainBond, maxBondResistance, touchVoltage } from './bonding.math';

it('본딩을 하면 두 손 사이의 전압이 없다', () => {
  expect(touchVoltage(10, 10, false)).toBe(100);
  expect(touchVoltage(10, 10, true)).toBe(0);
});
it('보호등전위본딩 도체: 가장 큰 보호접지도체의 1/2 이상, 구리 6 이상, 25 를 넘을 필요는 없다', () => {
  expect(mainBond(4).capped).toBe(6);
  expect(mainBond(16).capped).toBe(8);
  expect(mainBond(50).capped).toBe(25);
  expect(mainBond(95).capped).toBe(25);
});
it('보조 본딩의 저항', () => {
  expect(maxBondResistance(0.03)).toBeCloseTo(1666.67, 1);
  expect(maxBondResistance(100)).toBe(0.5);
  expect(maxBondResistance(100, true)).toBe(1.2);
});

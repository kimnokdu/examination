import { expect, it } from 'vitest';
import { charge, conduct, current, displace, enclosed, ratio, ringField, ringWay } from './displacement.math';

const d = 1e-5;
it('전하가 변하는 빠르기가 전류다', () => {
  for (const q of [0.05, 0.3, 0.62, 0.9]) expect((charge(q + d) - charge(q - d)) / (2 * d) / (2 * Math.PI)).toBeCloseTo(current(q), 6);
});
it('자계에 길의 길이를 곱하면 감싼 전류이고, 극판 밖에서는 전선 둘레와 같다', () => {
  for (const r of [0.5, 0.8, 1, 1.7, 3]) for (const at of ['wire', 'gap'] as const) expect(ringField(at, r) * r).toBeCloseTo(enclosed(at, r), 12);
  expect(ringField('gap', 0.5)).toBeCloseTo(0.5, 12);
  expect(ringField('gap', 2)).toBe(ringField('wire', 2));
  expect(ringField('gap', 0.999999)).toBeCloseTo(1, 4);
});
it('위로 흐르는 전류의 자계는 오른쪽에서 화면 안쪽으로, 앞에서 오른쪽으로 돈다', () => {
  expect(ringWay([1, 0, 0])[2]).toBe(-1);
  expect(ringWay([0, 0, 1])[0]).toBe(1);
});
it('두 전류가 같아지는 주파수는 2 MHz 이고, 비는 주파수에 비례한다', () => {
  expect(ratio(2e6)).toBeCloseTo(1, 9);
  expect(ratio(6e6)).toBeCloseTo(3, 9);
});
it('변위전류는 전계를 미분한 것이라 90° 앞선다', () => {
  for (const g of [20, 130, 290]) {
    expect(displace(g, 1)).toBeCloseTo(conduct(g + 90), 9);
    expect(((conduct(g + d) - conduct(g - d)) / (2 * d)) * (180 / Math.PI)).toBeCloseTo(displace(g, 1), 4);
  }
});

import { describe, expect, it } from 'vitest';
import { voltages } from './supply.math';

describe('저압 배전방식의 전압', () => {
  it('단상 3선식은 110 V 둘과 220 V 하나', () => {
    expect(voltages('1p3w').map((r) => [r.volt, r.pairs.length])).toEqual([[110, 2], [220, 1]]);
  });
  it('3상 4선식 220/380: 선과 N 셋은 220 V, 선끼리 셋은 380 V(√3 배)', () => {
    expect(voltages('3p4w').map((r) => [r.volt, r.pairs.length])).toEqual([[220, 3], [380, 3]]);
    expect(Math.round(220 * Math.sqrt(3))).toBe(381);
  });
  it('3상 3선식과 단상 2선식은 전압이 하나', () => {
    expect(voltages('3p3w').map((r) => r.volt)).toEqual([380]);
    expect(voltages('1p2w').map((r) => r.volt)).toEqual([220]);
  });
});

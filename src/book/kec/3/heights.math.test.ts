import { describe, expect, it } from 'vitest';
import { building, height, stepped, steps, cornerRise } from './heights.math';
import { specialHvHeight } from '../../../visuals/math/clearance';

describe('단수', () => {
  it('넘지 않으면 0, 조금이라도 넘으면 올려 센다', () => {
    expect([steps(160, 160), steps(160.5, 160), steps(170, 160), steps(170.1, 160), steps(345, 160)]).toEqual([0, 1, 1, 2, 19]);
    expect([steps(154, 35), steps(66, 35), steps(154, 60)]).toEqual([12, 4, 10]);
  });
});

describe('높이', () => {
  it('고압과 35 kV 이하', () => {
    expect([height(6.6, 'road'), height(6.6, 'rail'), height(6.6, 'bridge'), height(6.6, 'field')]).toEqual([6, 6.5, 3.5, 5]);
    expect([height(35, 'road'), height(35, 'rail'), height(35, 'bridge'), height(35, 'field')]).toEqual([6, 6.5, 4, 5]);
  });
  it('35 kV 초과, 160 kV 이하와 초과', () => {
    expect([height(35.1, 'field'), height(160, 'field'), height(160, 'hill'), height(154, 'bridge')]).toEqual([6, 6, 5, 5]);
    expect([height(161, 'field'), height(345, 'field'), height(345, 'rail'), height(345, 'hill'), height(220, 'rail')]).toEqual([6.12, 8.28, 8.78, 7.28, 7.22]);
  });
  it('요점 카드의 도해와 같은 값', () => {
    for (const kv of [22.9, 66, 154, 161, 230, 345, 765]) {
      expect(height(kv, 'field')).toBeCloseTo(specialHvHeight(kv, false), 9);
      expect(height(kv, 'hill')).toBeCloseTo(specialHvHeight(kv, true), 9);
    }
  });
});

describe('다른 단수 규정과 건조물', () => {
  it('시가지, 약전류, 건조물', () => {
    expect([stepped('town', 35), stepped('town', 154), stepped('line', 60), stepped('line', 154), stepped('building', 66)]).toEqual([10, 11.44, 2, 3.2, 3.6]);
  });
  it('건조물과의 간격', () => {
    expect(building('high', 'ins')).toEqual({ up: 2, side: 1.2 });
    expect(building('kv22', 'cable')).toEqual({ up: 1.2, side: 0.5 });
  });
});

describe('모서리', () => {
  it('원호는 옆쪽 간격의 연직선과 만나고 위쪽 간격보다 낮다', () => {
    for (const v of ['low', 'high', 'kv22'] as const) for (const w of ['ins', 'cable'] as const) {
      const { up, side } = building(v, w);
      expect(Math.hypot(side, cornerRise(up, side))).toBeCloseTo(up, 9);
      expect(cornerRise(up, side)).toBeLessThan(up);
    }
  });
});

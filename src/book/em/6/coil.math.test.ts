import { describe, expect, it } from 'vitest';
import { coilPath, moment, type Axis } from './coil.math';

describe('코일', () => {
  it.each([['x', 1], ['x', -1], ['y', 1], ['y', -1]] as [Axis, 1 | -1][])('축 %s, 방향 %i: 전류가 만드는 자속이 오른나사를 따른다', (axis, sense) => {
    const m = moment(coilPath({ axis, sense, center: [1, 2, 3], len: 1, r: 0.4, turns: 6 }), [1, 2, 3]);
    const k = axis === 'x' ? 0 : 1;
    expect(Math.sign(m[k])).toBe(sense);
    expect(Math.abs(m[k])).toBeCloseTo(6 * Math.PI * 0.4 ** 2, 1);
  });
});

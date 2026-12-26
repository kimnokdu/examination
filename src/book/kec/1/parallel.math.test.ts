import { describe, expect, it } from 'vitest';
import { ARRANGEMENTS, current, net, shownTenths, split } from './parallel.math';

describe('병렬 전선과 금속관', () => {
  it('세 상이 함께 든 관은 어느 순간에도 합이 0 이다', () => {
    for (let q = 0; q < 1; q += 0.03) for (const c of ARRANGEMENTS.mixed) expect(net(c, q)).toBeCloseTo(0, 9);
  });
  it('같은 상끼리 넣은 관은 한 가닥 전류의 두 배가 남는다', () => {
    ARRANGEMENTS.same.forEach((c, k) => expect(net(c, k / 3)).toBeCloseTo(2, 9));
    expect(net(ARRANGEMENTS.same[0], 0.1)).toBeCloseTo(2 * current(0, 0.1), 9);
  });
  it('화면에 적은 값을 더하면 1도마다 언제나 0 이다', () => {
    for (let deg = 0; deg < 360; deg++) {
      for (const pipes of Object.values(ARRANGEMENTS)) {
        const shown = shownTenths(pipes, deg / 360);
        expect(shown.reduce((a, b) => a + b, 0)).toBe(0);
        shown.forEach((v, i) => expect(Math.abs(v / 10 - net(pipes[i], deg / 360))).toBeLessThanOrEqual(0.1 + 1e-9));
      }
    }
  });
  it('짧은 가닥이 더 많이 나른다', () => {
    expect(split(90, 10, 12.5)).toEqual([50, 40]);
    expect(split(90, 10, 10)).toEqual([45, 45]);
  });
});

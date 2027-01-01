import { describe, expect, it } from 'vitest';
import { LIMIT, TAU, final, hoursToLimit, rise } from './temp-rise.math';

describe('온도상승', () => {
  it('정격 부하는 한도에 머물고 넘지 않는다', () => {
    expect(final(1)).toBe(LIMIT);
    expect(hoursToLimit(1, 0)).toBeNull();
    expect(rise(100 * TAU, 1, 0)).toBeCloseTo(LIMIT, 9);
  });
  it('시정수만큼 지나면 남은 차의 63%를 간다', () => expect(rise(TAU, 1.3, 0) / final(1.3)).toBeCloseTo(1 - 1 / Math.E, 12));
  it('한도에 닿는 시간에 온도상승이 한도다', () => {
    for (const m of [1.1, 1.3, 1.5]) for (const from of [0, final(0.7)]) expect(rise(hoursToLimit(m, from)!, m, from)).toBeCloseTo(LIMIT, 9);
    expect(hoursToLimit(1.3, final(0.7))!).toBeLessThan(hoursToLimit(1.3, 0)!);
  });
});

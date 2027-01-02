import { describe, expect, it } from 'vitest';
import { maxResistance, NUMERATOR, parallel, rise, safe, shownMax } from './mixing.math';

describe('중성점 접지저항(KEC 142.5)', () => {
  it('150, 300, 600 을 1선 지락전류로 나눈다', () => {
    expect([maxResistance(5, 'none'), maxResistance(5, 'slow'), maxResistance(5, 'fast')]).toEqual([30, 60, 120]);
  });
  it('한도의 저항에 지락전류가 흐르면 전압은 나누기 전의 값이다', () => {
    for (const ig of [2, 3, 7, 10]) expect(rise(ig, maxResistance(ig, 'none'))).toBeCloseTo(150, 9);
  });
  it('화면에 적는 한도의 저항으로는 어느 지락전류에서도 전압이 한도를 넘지 않는다', () => {
    for (const trip of ['none', 'slow', 'fast'] as const)
      for (let ig = 2; ig <= 10; ig++) expect(rise(ig, shownMax(ig, trip))).toBeLessThanOrEqual(NUMERATOR[trip] + 1e-9);
    expect([shownMax(8, 'none'), shownMax(5, 'none'), shownMax(7, 'slow')]).toEqual([18.7, 30, 42.8]);
  });
  it('같으면 이하이므로 적합하다', () => {
    expect([safe(5, 30, 'none'), safe(5, 35, 'none'), safe(5, 35, 'slow')]).toEqual([true, false, true]);
  });
});

it('나란히 이은 접지', () => {
  expect([parallel(200, 8), parallel(150, 6)]).toEqual([25, 25]);
});

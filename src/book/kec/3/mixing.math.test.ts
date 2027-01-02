import { describe, expect, it } from 'vitest';
import { maxResistance, parallel, rise, safe } from './mixing.math';

describe('중성점 접지저항(KEC 142.5)', () => {
  it('150, 300, 600 을 1선 지락전류로 나눈다', () => {
    expect([maxResistance(5, 'none'), maxResistance(5, 'slow'), maxResistance(5, 'fast')]).toEqual([30, 60, 120]);
  });
  it('한도의 저항에 지락전류가 흐르면 전압은 나누기 전의 값이다', () => {
    for (const ig of [2, 3, 7, 10]) expect(rise(ig, maxResistance(ig, 'none'))).toBeCloseTo(150, 9);
  });
  it('같으면 이하이므로 적합하다', () => {
    expect([safe(5, 30, 'none'), safe(5, 35, 'none'), safe(5, 35, 'slow')]).toEqual([true, false, true]);
  });
});

it('나란히 이은 접지', () => {
  expect([parallel(200, 8), parallel(150, 6)]).toEqual([25, 25]);
});

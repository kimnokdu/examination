import { expect, it } from 'vitest';
import { LEAK, RATED, add, ctCore, lineCurrent, lineCurrents, meterPhasor, size, toEarth } from './instrument.math';

it('CT: 1차와 2차의 기자력을 더하면 여자분이고, 저항 부담이면 2차 전류와 2차 전압의 위상이 반대 부호로 같다', () => {
  for (let a = 0; a < 6.3; a += 0.1) for (const open of [false, true]) {
    const s = ctCore(a, open);
    expect(s.first + s.second).toBeCloseTo(s.net, 9);
    // 2차 전압은 자속의 기울기
    expect(s.volt).toBeCloseTo((ctCore(a + 1e-5, open).flux - ctCore(a - 1e-5, open).flux) / 2e-5, 4);
    if (!open && Math.abs(s.volt) > 1e-3) expect(-s.second / s.volt).toBeCloseTo(-ctCore(1, false).second / ctCore(1, false).volt, 6);
    expect(Math.abs(s.flux)).toBeLessThanOrEqual(1);
  }
  expect(ctCore(0, true).volt).toBeCloseTo(10); // 전류가 0을 지날 때 가장 높다
});
it('CT 두 대: 가동접속은 1배, 교차접속은 √3배', () => {
  expect(size(meterPhasor('sum'))).toBeCloseTo(1);
  expect(size(meterPhasor('cross'))).toBeCloseTo(Math.sqrt(3));
  expect(lineCurrent(2.5, 12, 'sum')).toBeCloseTo(30);
  expect(lineCurrent(2.5 * Math.sqrt(3), 12, 'cross')).toBeCloseTo(30);
});
it('ZCT: 부하가 고르지 않아도 세 선의 합은 0이고, 지락이면 새는 전류만 남는다', () => {
  expect(size(add(...lineCurrents('balanced')))).toBeCloseTo(0);
  expect(size(add(...lineCurrents('uneven')))).toBeCloseTo(0);
  expect(size(add(...lineCurrents('ground')))).toBeCloseTo(LEAK);
});
it('GPT: 완전 지락이면 건전한 두 상이 √3배, 열린 Δ에는 상전압의 3배가 나온다', () => {
  expect(size(add(...toEarth('none')))).toBeCloseTo(0);
  for (const [k, f] of (['a', 'b', 'c'] as const).entries()) {
    const v = toEarth(f).map(size);
    expect(v[k]).toBe(0);
    v.forEach((x, i) => i !== k && expect(x).toBeCloseTo(Math.sqrt(3)));
    expect(size(add(...toEarth(f))) * RATED).toBeCloseTo(190.5, 1);
  }
});

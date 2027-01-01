import { describe, expect, it } from 'vitest';
import { control, noLoad, ratio, series3, SH, shunt3 } from './three-phase.math';

type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const rot = (d: number): C => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)];

describe('3상 직권 정류자 전동기', () => {
  it('두 권선의 쇄교자속에서 따로 구한 임피던스와 같다', () => {
    for (const b of [0, 40, 90, 150, 170]) for (const n of [0, 0.6, 1, 1.5]) {
      const flux = add([1, 0], rot(-b)); // 고정자 기자력 + b 만큼 뒤진 회전자 기자력
      const z = mul([0, 1], add(flux, mul([1 - n, 0], mul(rot(b), flux)))); // 고정자 전압 + 브러시 전압(크기는 슬립에 비례)
      const m = series3(b, n);
      expect(m.r).toBeCloseTo(z[0], 9); expect(m.x - 0.2).toBeCloseTo(z[1], 9);
    }
  });
  it('0°에서 토크가 없고, 입력은 토크와 속도의 곱이며, 동기속도의 역률각은 90° − β/2', () => {
    expect(series3(0, 0).T).toBeCloseTo(0, 12);
    for (const b of [60, 120, 160]) { const m = series3(b, 0.8); expect(m.I * m.pf).toBeCloseTo(m.T * 0.8, 9); }
    const m = series3(150, 1); expect((Math.atan2(m.x - 0.2, m.r) * 180) / Math.PI).toBeCloseTo(15, 9);
    for (let n = 0.3; n < 1.5; n += 0.1) expect(series3(150, n + 0.1).T).toBeLessThan(series3(150, n).T);
    for (let b = 0; b <= 170; b += 5) for (let n = 0; n <= 1.6; n += 0.1) expect(series3(b, n).T).toBeLessThan(4);
  });
});
describe('3상 분권 정류자 전동기', () => {
  it('예제: 60° 벌리면 60 V, 슬립 0.3. 엇갈리면 동기속도보다 빠르다', () => {
    expect(control(60)).toBeCloseTo(60, 9); expect(noLoad(60)).toBeCloseTo(0.7, 9); expect(noLoad(-60)).toBeCloseTo(1.3, 9); expect(noLoad(0)).toBe(1);
  });
  it('sE2 = Ec + I2r2 가 닫히고, 늦추면 역률이 좋아져 1을 지난다', () => {
    for (const ec of [0.1, 0.35]) for (const psi of [0, 6, 12]) {
      const v = shunt3(ec, psi); const a = (psi * Math.PI) / 180;
      expect(ec * Math.cos(a) + v.drop[0]).toBeCloseTo(v.s, 12); expect(-ec * Math.sin(a) + v.drop[1]).toBeCloseTo(0, 12);
      expect(v.lead).toBeCloseTo(v.drop[1] / SH.rI, 12);
    }
    expect(shunt3(0.3, 0).pf).toBeCloseTo(0.857, 3); expect(shunt3(0.3, 7).pf).toBeGreaterThan(0.999);
  });
});
it('주파수 변환기: 멈추면 그대로, 동기속도로 반대로 돌리면 직류', () => {
  expect(ratio(0) * 60).toBe(60); expect(ratio(1)).toBe(0); expect(ratio(1500 / 1800) * 60).toBeCloseTo(10, 9); expect(ratio(-1500 / 1800) * 60).toBeCloseTo(110, 9);
});

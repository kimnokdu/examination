import { describe, expect, it } from 'vitest';
import { coax, field, GMR, INNER, linked, pair, solenoid, upTo } from './shape.math';

const MU0 = 4e-7 * Math.PI;
/** 0 에서 x 까지 B × 얽히는 몫을 r 로 더한 것 / I [μH/m] */
function summed(x: number, n = 20000): number {
  let s = 0;
  for (let i = 0; i < n; i++) { const u = ((i + 0.5) * x) / n; s += field(u) * linked(u) * (x / n); }
  return (MU0 / (2 * Math.PI)) * s * 1e6;
}

describe('모양별 인덕턴스', () => {
  it('내부 인덕턴스는 0.05 μH/m 이고 자속을 조각내어 더한 것과 같다', () => {
    expect(INNER).toBeCloseTo(0.05, 12);
    for (const x of [0.5, 1, 2.5, 4]) expect(upTo(x)).toBeCloseTo(summed(x), 5);
    expect(upTo(4)).toBeCloseTo(coax(4), 12);
  });
  it('왕복 전선은 기하학적 평균반지름으로 한 식이 된다', () => {
    for (const r of [5, 20, 40]) expect(pair(r)).toBeCloseTo(0.4 * Math.log(r / GMR), 12);
  });
  it('외부 인덕턴스와 정전용량의 곱은 μ0 ε0 이다', () => {
    const eps = 8.854187817e-12;
    const C = (2 * Math.PI * eps) / Math.log(3);
    expect(((coax(3) - INNER) * 1e-6 * C) / (MU0 * eps)).toBeCloseTo(1, 12);
  });
  it('솔레노이드는 권수의 제곱에 비례한다', () => {
    expect(solenoid(400) / solenoid(100)).toBeCloseTo(16, 12);
    expect(solenoid(200)).toBeCloseTo(0.158, 3);
  });
});

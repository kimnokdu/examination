import { describe, expect, it } from 'vitest';
import { capacitorSwing, capacitorZoom, firstOrder, firstOrderArea, pulseResponse, rcSeries, riseTime, rlDivider, rlSeries, timeToReach } from './transient.math';

/** 1차 미분방정식 dx/dt = f(x) 를 룽게-쿠타로 푼다 */
function rk4(f: (x: number, t: number) => number, x0: number, t: number, n = 2000) {
  const h = t / n;
  let x = x0;
  for (let k = 0; k < n; k++) {
    const s = k * h;
    const a = f(x, s);
    const b = f(x + (h / 2) * a, s + h / 2);
    const c = f(x + (h / 2) * b, s + h / 2);
    const d = f(x + h * c, s + h);
    x += (h / 6) * (a + 2 * b + 2 * c + d);
  }
  return x;
}

describe('1차 과도현상', () => {
  it('RL: 닫힌 식이 L di/dt + R i = e 의 수치해와 같다', () => {
    const [e, r, l, t] = [10, 5, 0.5, 0.13];
    expect(rlSeries('on', e, r, l, t).i).toBeCloseTo(rk4((i) => (e - r * i) / l, 0, t), 9);
    expect(rlSeries('short', e, r, l, t).i).toBeCloseTo(rk4((i) => (-r * i) / l, e / r, t), 9);
    expect(rlSeries('on', e, r, l, 0).vL).toBe(e);
    expect(rlSeries('short', e, r, l, 0).vL).toBe(-e);
  });
  it('RC: 충전과 방전의 전압과 전류', () => {
    const [e, r, c, t] = [10, 1000, 100e-6, 0.07];
    expect(rcSeries('charge', e, r, c, t).vC).toBeCloseTo(rk4((v) => (e - v) / (r * c), 0, t), 9);
    expect(rcSeries('discharge', e, r, c, t).vC).toBeCloseTo(rk4((v) => -v / (r * c), e, t), 9);
    expect(rcSeries('charge', e, r, c, 0).i).toBeCloseTo(e / r, 12);
    expect(rcSeries('discharge', e, r, c, 0).i).toBeCloseTo(-e / r, 12);
  });
  it('시정수의 값과 상승시간', () => {
    expect(firstOrder(0, 1, 2, 2)).toBeCloseTo(0.632, 3);
    expect(firstOrder(1, 0, 2, 2)).toBeCloseTo(0.368, 3);
    expect(timeToReach(0.5, 1)).toBeCloseTo(Math.LN2, 12);
    expect(riseTime(1)).toBeCloseTo(Math.log(9), 12);
    expect(riseTime(3)).toBeCloseTo(6.59, 2);
  });
  it('넓이는 값을 더한 것이다', () => {
    expect(firstOrderArea(3, 1, 0.4, 1.1)).toBeCloseTo(rk4((_, t) => firstOrder(3, 1, 0.4, t), 0, 1.1), 9);
  });
  it('r1 뒤의 r2∥L: 수치해, 처음과 끝, 마디의 전류', () => {
    const [e, r1, r2, l] = [18, 3, 6, 0.4];
    const t = 0.31;
    const iL = rk4((i) => ((e / r1 - i) * ((r1 * r2) / (r1 + r2))) / l, 0, t);
    const s = rlDivider(e, r1, r2, l, t);
    expect(s.iL).toBeCloseTo(iL, 9);
    expect(s.i1).toBeCloseTo(s.i2 + s.iL, 12);
    expect(rlDivider(e, r1, r2, l, 0)).toMatchObject({ rth: 2, tau: 0.2, iL: 0, v: 12, i1: 2, i2: 2 });
    expect(rlDivider(e, r1, r2, l, 100).iL).toBeCloseTo(6, 9);
    expect(rlDivider(e, r1, r2, l, 100).v).toBeCloseTo(0, 9);
  });
  it('구형파 응답: 오래 되풀이한 수치해와 같다', () => {
    for (const k of [0.1, 1, 8]) {
      // 빈 콘덴서에서 시작해 충분히 되풀이한다
      let v = 0;
      for (let n = 0; n < 60; n++) {
        v = firstOrder(v, 1, k, 1);
        v = firstOrder(v, 0, k, 1);
      }
      expect(pulseResponse(k, 0).vC).toBeCloseTo(v, 6);
      for (const t of [0.3, 0.999, 1.4, 1.999]) expect(pulseResponse(k, t).vC + pulseResponse(k, t).vR).toBeCloseTo(t < 1 ? 1 : 0, 12);
      expect(pulseResponse(k, 1.5).vC).toBeCloseTo(rk4((x) => -x / k, pulseResponse(k, 1).vC, 0.5), 9);
    }
  });
  it('시정수가 짧으면 저항 전압이 기울기, 길면 콘덴서 전압이 넓이를 닮는다', () => {
    expect(Math.abs(pulseResponse(0.05, 0.5).vR)).toBeLessThan(1e-4);
    expect(pulseResponse(0.05, 1.000001).vR).toBeCloseTo(-1, 4);
    const k = 20;
    expect(pulseResponse(k, 1).vC - pulseResponse(k, 0).vC).toBeCloseTo(0.5 / k, 3);
  });
  it('콘덴서 출력의 세로 늘림: 파형이 그래프 안에 있고, τ 가 길어도 납작해지지 않는다', () => {
    for (let log = -13; log <= 10; log++) {
      const k = 10 ** (log / 10);
      const m = capacitorZoom(k);
      const values = Array.from({ length: 401 }, (_, n) => pulseResponse(k, n / 200).vC);
      const [lo, hi] = [Math.min(...values), Math.max(...values)];
      expect(hi - lo).toBeCloseTo(capacitorSwing(k), 6);
      expect(lo).toBeGreaterThanOrEqual(0.5 - 1.1 / m);
      expect(hi).toBeLessThanOrEqual(0.5 + 1.1 / m);
      expect((m * (hi - lo)) / 2.2).toBeGreaterThan(0.3);
    }
  });
});

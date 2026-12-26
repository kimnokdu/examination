import { describe, expect, it } from 'vitest';
import { damping, first, overshoot, peakTime, percent, poles, second, settleRule, times, zetaFromOvershoot } from './response.math';

/** y'' + 2ζy' + y = 1 을 룽게-쿠타로 푼다(ω_n = 1) */
function numeric(z: number, end: number, h = 0.002) {
  const f = (y: number, v: number) => [v, 1 - y - 2 * z * v];
  const out: [number, number][] = [[0, 0]];
  let y = 0;
  let v = 0;
  for (let i = 1; i <= Math.round(end / h); i++) {
    const [a1, b1] = f(y, v);
    const [a2, b2] = f(y + (h / 2) * a1, v + (h / 2) * b1);
    const [a3, b3] = f(y + (h / 2) * a2, v + (h / 2) * b2);
    const [a4, b4] = f(y + h * a3, v + h * b3);
    y += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
    v += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    out.push([i * h, y]);
  }
  return out;
}

describe('표준 2차계', () => {
  it.each([0, 0.1, 0.5, 0.707, 0.95, 0.999999, 1, 1.000001, 1.05, 1.5, 2])('닫힌 식이 수치해와 같다 ζ = %s', (z) => {
    for (const [x, y] of numeric(z, 20).filter((_, i) => i % 500 === 0)) expect(second(z, x)).toBeCloseTo(y, 5);
  });
  it.each([0.1, 0.2, 0.5, 0.707, 0.9])('오버슈트와 첨두시간 ζ = %s', (z) => {
    const data = numeric(z, 12);
    const top = data.reduce((a, b) => (b[1] > a[1] ? b : a));
    expect(top[1] - 1).toBeCloseTo(overshoot(z), 5);
    expect(top[0]).toBeCloseTo(peakTime(z, 1)!, 2);
    expect(zetaFromOvershoot(overshoot(z))).toBeCloseTo(z, 10);
  });
  it('감쇠비(제2오버슈트/최대 오버슈트)는 M_p 의 제곱', () => {
    const z = 0.3;
    const wd = Math.sqrt(1 - z * z);
    expect((second(z, (3 * Math.PI) / wd) - 1) / (second(z, Math.PI / wd) - 1)).toBeCloseTo(overshoot(z) ** 2, 10);
  });
  it.each([[0.2, 0.02], [0.5, 0.02], [0.5, 0.05], [0.8, 0.05], [1, 0.02], [1.5, 0.05], [0.1, 0.02]])('지연·상승·정정시간 ζ = %s, ±%s', (z, band) => {
    const t = times(z, 2, band);
    const data = numeric(z, 14 / Math.min(z, 0.3));
    const at = (level: number) => data.find((d) => d[1] >= level)![0] / 2;
    expect(t.delay).toBeCloseTo(at(0.5), 2);
    expect(t.r10).toBeCloseTo(at(0.1), 2);
    expect(t.r90).toBeCloseTo(at(0.9), 2);
    const last = [...data].reverse().find((d) => Math.abs(d[1] - 1) > band)![0] / 2;
    expect(t.settle).toBeCloseTo(last, 2);
  });
  it('어림식이 본문이 말한 만큼만 다르다', () => {
    for (const z of [0.3, 0.5, 0.7]) {
      expect(Math.abs(times(z, 1, 0.05).delay - (1 + 0.7 * z))).toBeLessThan(0.07);
    }
    expect(times(0.5, 1, 0.02).settle).toBeCloseTo(settleRule(0.5, 1, 0.02), 0);
  });
  it('본문이 든 ζ = 0.707 의 ±5 % 정정시간: 잰 값 2.9, 어림 4.2. 임계제동보다 먼저 든다', () => {
    expect(times(0.707, 1, 0.05).settle).toBeCloseTo(2.9, 1);
    expect(settleRule(0.707, 1, 0.05)).toBeCloseTo(4.2, 1);
    expect(times(0.707, 1, 0.05).settle).toBeLessThan(times(1, 1, 0.05).settle);
  });
  it.each([[0.02, 0.78, 3.6, 5.8], [0.05, 0.69, 2.9, 4.7]])('±%s 에서 가장 먼저 정정하는 감쇠비는 %s', (band, best, fast, critical) => {
    const all = Array.from({ length: 301 }, (_, i) => 0.6 + i * 0.001).map((z) => ({ z, t: times(z, 1, band).settle }));
    const min = all.reduce((a, b) => (b.t < a.t ? b : a));
    expect(min.z).toBeCloseTo(best, 2);
    expect(min.t).toBeCloseTo(fast, 1);
    expect(times(1, 1, band).settle).toBeCloseTo(critical, 1);
    if (band === 0.02) expect(times(0.7, 1, band).settle).toBeGreaterThan(times(1, 1, band).settle);
  });
  it('1 % 보다 작은 오버슈트는 0.0 으로 적지 않는다', () => {
    expect([overshoot(0.95), overshoot(0.5), overshoot(1)].map(percent)).toEqual(['0.007', '16.3', '0.0']);
  });
  it('극점과 꼴의 이름', () => {
    expect(poles(0.6, 5)).toEqual([[-3, 4], [-3, -4]]);
    expect(poles(0, 2)).toEqual([[0, 2], [0, -2]]);
    const [p, q] = poles(1.25, 4);
    expect([p[0], q[0]]).toEqual([-2, -8]);
    expect([0, 0.5, 1, 1.5].map(damping)).toEqual(['undamped', 'under', 'critical', 'over']);
  });
});

describe('1차계', () => {
  it('계단 응답을 미분하면 임펄스, 쌓으면 램프', () => {
    const tau = 0.8;
    for (const t of [0.3, 1, 2.5]) {
      const h = 1e-5;
      expect((first('step', tau, t + h) - first('step', tau, t - h)) / (2 * h)).toBeCloseTo(first('impulse', tau, t), 6);
      expect((first('ramp', tau, t + h) - first('ramp', tau, t - h)) / (2 * h)).toBeCloseTo(first('step', tau, t), 6);
    }
    expect(20 - first('ramp', tau, 20)).toBeCloseTo(tau, 8);
  });
});

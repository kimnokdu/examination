import { describe, expect, it } from 'vitest';
import { areaUpTo } from './laplace.math';
import { CAP, circuitStep, IND, input, output, ramp2, SLOPE, step2, tau, WN, type Element, type Input } from './transfer.math';

/** y'' + 2ζω y' + ω² y = ω² x 를 작은 걸음으로 푼다 */
function solve2(z: number, x: (t: number) => number, T: number) {
  let [y, d] = [0, 0];
  const n = 20000;
  const h = T / n;
  const f = (t: number, a: number, b: number) => [b, WN * WN * (x(t) - a) - 2 * z * WN * b];
  for (let i = 0; i < n; i++) {
    const t = i * h;
    const k1 = f(t, y, d), k2 = f(t + h / 2, y + (h / 2) * k1[0], d + (h / 2) * k1[1]);
    const k3 = f(t + h / 2, y + (h / 2) * k2[0], d + (h / 2) * k2[1]), k4 = f(t + h, y + h * k3[0], d + h * k3[1]);
    y += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    d += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
  return y;
}

describe('기본 요소', () => {
  it('2차 지연의 식은 미분방정식을 직접 푼 값과 같다', () => {
    for (const z of [0.2, 0.6, 1, 1.4]) {
      for (const t of [0.3, 1.5, 4]) {
        expect(step2(z, t)).toBeCloseTo(solve2(z, () => 1, t), 6);
        expect(ramp2(z, t)).toBeCloseTo(solve2(z, (u) => u, t), 6);
      }
    }
  });
  it('출력의 라플라스 변환을 입력의 변환으로 나누면 G(s) 다', () => {
    const s = 2;
    const G: [Element, number, number][] = [
      ['gain', 1.5, 1.5], ['integ', 1.5, 1.5 / s], ['lag1', 0.8, 1 / (1 + 0.8 * s)],
      ['lag2', 0.6, (WN * WN) / (s * s + 2 * 0.6 * WN * s + WN * WN)], ['dead', 1, Math.exp(-s)],
    ];
    const X: Record<Input, number> = { step: 1 / s, ramp: SLOPE / (s * s) };
    for (const [el, v, want] of G) {
      for (const kind of ['step', 'ramp'] as Input[]) {
        const late = el === 'dead' ? v : 0;
        // 부동작 요소는 v 초부터 값이 있으므로 그 뒤만 적분한다
        const Y = Math.exp(-s * late) * areaUpTo((t) => output(el, kind, v, t + late), s, 30, 20000);
        expect(Y / X[kind], `${el} ${kind}`).toBeCloseTo(want, 5);
      }
    }
  });
  it('미분 요소는 램프의 기울기에 K 를 곱한 일정한 값을 낸다', () => {
    expect(output('diff', 'ramp', 2, 3)).toBeCloseTo(2 * (input('ramp', 3.001) - input('ramp', 2.999)) / 0.002, 8);
    expect(output('diff', 'step', 2, 3)).toBe(0);
  });
  it('1차 지연은 τ 에서 63.2 % 다', () => {
    expect(output('lag1', 'step', 0.5, 0.5)).toBeCloseTo(0.632, 3);
  });
});

describe('RC, RL 회로', () => {
  it('회로의 식 RC dv/dt + v = 1 과 L di/dt + Ri = 1 을 푼 값과 같다', () => {
    const R = 3000;
    let v = 0;
    const h = 1e-5;
    for (let i = 0; i < 30000; i++) v += (h * (1 - v)) / (R * CAP);
    expect(circuitStep('rcC', R, 0.3)).toBeCloseTo(v, 4);
    expect(circuitStep('rcR', R, 0.3)).toBeCloseTo(1 - v, 4);
    let i = 0;
    for (let k = 0; k < 30000; k++) i += (h * (1 - 5 * i)) / IND;
    expect(circuitStep('rlR', 5, 0.3)).toBeCloseTo(5 * i, 4);
    expect(circuitStep('rlL', 5, 0.3)).toBeCloseTo(1 - 5 * i, 4);
    expect(tau('rlR', 5)).toBe(0.2);
    expect(tau('rcC', 3000)).toBeCloseTo(0.3);
  });
});

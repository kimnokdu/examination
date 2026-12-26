/** 전달함수의 그림과 예제가 쓰는 셈. 초깃값은 모두 0, t 는 0 이상 */

export type Element = 'gain' | 'diff' | 'integ' | 'lag1' | 'lag2' | 'dead';
export type Input = 'step' | 'ramp';
/** 램프의 기울기 */
export const SLOPE = 0.5;
/** 2차 지연 요소의 고유각주파수(rad/s) */
export const WN = 3;

export const input = (kind: Input, t: number) => (t < 0 ? 0 : kind === 'step' ? 1 : SLOPE * t);

/** 표준형 2차 요소의 단위 계단 응답 */
export function step2(z: number, t: number): number {
  if (t <= 0) return 0;
  if (Math.abs(z - 1) < 1e-9) return 1 - (1 + WN * t) * Math.exp(-WN * t);
  if (z < 1) {
    const wd = WN * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * WN * t) * (Math.cos(wd * t) + ((z * WN) / wd) * Math.sin(wd * t));
  }
  const [p, q] = roots(z);
  return 1 + (q * Math.exp(p * t) - p * Math.exp(q * t)) / (p - q);
}
const roots = (z: number) => [1, -1].map((k) => WN * (-z + k * Math.sqrt(z * z - 1)));

/** 같은 요소의 단위 램프(기울기 1) 응답. 계단 응답을 0부터 t까지 쌓은 것이다 */
export function ramp2(z: number, t: number): number {
  if (t <= 0) return 0;
  if (Math.abs(z - 1) < 1e-9) return t - 2 / WN + (2 / WN + t) * Math.exp(-WN * t);
  if (z < 1) {
    const wd = WN * Math.sqrt(1 - z * z);
    return t - (2 * z) / WN + Math.exp(-z * WN * t) * (((2 * z) / WN) * Math.cos(wd * t) + ((2 * z * z - 1) / wd) * Math.sin(wd * t));
  }
  const [p, q] = roots(z);
  return t + ((q / p) * (Math.exp(p * t) - 1) - (p / q) * (Math.exp(q * t) - 1)) / (p - q);
}

/**
 * 요소의 출력. v 는 요소마다 하나뿐인 상수다: 비례·미분·적분은 이득 K, 1차 지연은 시정수 τ, 2차 지연은 감쇠비 ζ, 부동작은 늦는 시간 T_d.
 * 미분 요소에 계단을 넣으면 t = 0 의 임펄스만 나오므로 t > 0 의 값은 0이다.
 */
export function output(el: Element, kind: Input, v: number, t: number): number {
  if (t < 0) return 0;
  switch (el) {
    case 'gain': return v * input(kind, t);
    case 'diff': return kind === 'step' ? 0 : v * SLOPE;
    case 'integ': return kind === 'step' ? v * t : (v * SLOPE * t * t) / 2;
    case 'lag1': return kind === 'step' ? 1 - Math.exp(-t / v) : SLOPE * (t - v * (1 - Math.exp(-t / v)));
    case 'lag2': return kind === 'step' ? step2(v, t) : SLOPE * ramp2(v, t);
    case 'dead': return input(kind, t - v);
  }
}

/** 직렬 회로에서 출력을 뽑는 자리. RC 의 C 와 R, RL 의 R 과 L */
export type Circuit = 'rcC' | 'rcR' | 'rlR' | 'rlL';
/** 고정한 값: C = 100 μF, L = 1 H */
export const CAP = 100e-6;
export const IND = 1;
/** R 은 Ω. 시정수(초) */
export const tau = (c: Circuit, R: number) => (c.startsWith('rc') ? R * CAP : IND / R);
/** 출력이 처음에 0에서 시작하는 쪽(RC 의 C, RL 의 R)인가 */
export const lowPass = (c: Circuit) => c === 'rcC' || c === 'rlR';
/** 1 V 계단을 넣었을 때의 출력 전압 */
export const circuitStep = (c: Circuit, R: number, t: number) => {
  const e = Math.exp(-t / tau(c, R));
  return lowPass(c) ? 1 - e : e;
};

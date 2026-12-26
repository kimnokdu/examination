/** 시간응답의 셈. 초깃값은 모두 0, t 는 0 이상 */
import { step2, WN } from '../1/transfer.math';

export type Test = 'impulse' | 'step' | 'ramp';

/** 시험 입력. 임펄스는 t = 0 의 충격이라 t > 0 에서는 0이다. 램프의 기울기는 1 */
export const testInput = (kind: Test, t: number) => (t < 0 ? 0 : kind === 'impulse' ? 0 : kind === 'step' ? 1 : t);

/** 1차계 1/(τs+1) 의 응답 */
export function first(kind: Test, tau: number, t: number): number {
  if (t < 0) return 0;
  const e = Math.exp(-t / tau);
  return kind === 'impulse' ? e / tau : kind === 'step' ? 1 - e : t - tau * (1 - e);
}

/** 표준 2차계의 단위 계단 응답. x = ω_n t. 셈은 1-17 의 것을 ω_n t 로 바꾸어 쓴다 */
export const second = (zeta: number, x: number) => step2(zeta, x / WN);

export type Damping = 'undamped' | 'under' | 'critical' | 'over';
export const damping = (z: number): Damping => (z < 1e-9 ? 'undamped' : z < 1 - 1e-9 ? 'under' : z <= 1 + 1e-9 ? 'critical' : 'over');

/** 극점 둘. [실수부, 허수부] */
export function poles(z: number, wn: number): [number, number][] {
  if (z < 1) {
    const re = z === 0 ? 0 : -z * wn;
    const wd = wn * Math.sqrt(1 - z * z);
    return [[re, wd], [re, -wd]];
  }
  const r = Math.sqrt(z * z - 1);
  return [[wn * (-z + r), 0], [wn * (-z - r), 0]];
}

export const dampedFrequency = (z: number, wn: number) => (z < 1 ? wn * Math.sqrt(1 - z * z) : null);
/** 최대 오버슈트(끝값 1에 대한 비). ζ ≥ 1 이면 0 */
export const overshoot = (z: number) => (z >= 1 ? 0 : Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z)));
/** 오버슈트를 퍼센트로 적은 글. 1 % 보다 작으면 0.0 으로 뭉개지 않게 한 자리를 남긴다 */
export const percent = (mp: number) => (mp > 0 && mp < 0.01 ? (mp * 100).toPrecision(1) : (mp * 100).toFixed(1));
/** 첫 꼭대기의 시각. ζ ≥ 1 이면 꼭대기가 없다 */
export const peakTime = (z: number, wn: number) => (z >= 1 ? null : Math.PI / (wn * Math.sqrt(1 - z * z)));
/** 오버슈트 M_p(0~1) 를 내는 감쇠비 */
export const zetaFromOvershoot = (mp: number) => -Math.log(mp) / Math.hypot(Math.PI, Math.log(mp));

/** 처음으로 level 에 이르는 ω_n t */
function reach(z: number, level: number): number {
  let lo = 0;
  let hi = 0.01;
  while (second(z, hi) < level) { lo = hi; hi += 0.01; }
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (second(z, mid) < level) lo = mid; else hi = mid;
  }
  return hi;
}

/** 오차가 ±band 안에 들어가 다시 나오지 않는 ω_n t. ζ > 0 일 때만 */
function settle(z: number, band: number): number {
  const out = (x: number) => Math.abs(second(z, x) - 1) > band;
  // 포락선(부족제동)이나 느린 극점(과제동)이 띠보다 훨씬 좁아지는 때
  const slow = z < 1 ? z : z - Math.sqrt(z * z - 1);
  const end = 14 / slow;
  const h = 0.01;
  let x = end;
  while (x > 0 && !out(x)) x -= h;
  let lo = x;
  let hi = x + h;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (out(mid)) lo = mid; else hi = mid;
  }
  return hi;
}

/** 지연·상승·정정시간(초). band 는 0.02 나 0.05 */
export function times(z: number, wn: number, band: number) {
  return {
    delay: reach(z, 0.5) / wn,
    r10: reach(z, 0.1) / wn,
    r90: reach(z, 0.9) / wn,
    settle: settle(z, band) / wn,
  };
}

/** 정정시간의 어림: ±2 % 는 4/(ζω_n), ±5 % 는 3/(ζω_n). 0 < ζ < 1 */
export const settleRule = (z: number, wn: number, band: number) => (band === 0.02 ? 4 : 3) / (z * wn);

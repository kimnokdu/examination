/**
 * 전기영상법의 셈. 상수(1/4πε)는 빼고 전하는 실전하 Q 를 1 로 둔다.
 * 그림과 시험이 같은 셈을 본다.
 */

/** 무한 접지 평면에서 d 만큼 떨어진 점전하: 수선의 발에서 x 인 곳의 유도 면전하밀도(Q = 1) */
export const planeSigma = (x: number, d: number) => -d / (2 * Math.PI * Math.hypot(x, d) ** 3);

export interface Source { q: number; x: number }

/** 반지름 a 인 구(중심이 원점)와 x = d 의 점전하 1. 구 안에 놓는 영상전하들. 접지하지 않은 구는 처음 전하가 없다고 본다 */
export function sphereImages(a: number, d: number, grounded: boolean): Source[] {
  const first = { q: -a / d, x: (a * a) / d };
  return grounded ? [first] : [first, { q: a / d, x: 0 }];
}
/** 구와 실전하가 만드는 전위. (x, p) 는 축 방향과 축에서의 거리 */
export const potential = (list: readonly Source[], x: number, p: number) => list.reduce((v, s) => v + s.q / Math.hypot(x - s.x, p), 0);
/** 구 겉면에서 바깥쪽 전계. θ 는 실전하 쪽에서 잰 각. 면전하밀도는 여기에 ε 를 곱한 것(상수 1/4π 를 곱해야 한다) */
export function radialField(a: number, d: number, grounded: boolean, theta: number): number {
  const c = Math.cos(theta);
  return [{ q: 1, x: d }, ...sphereImages(a, d, grounded)].reduce((e, s) => e + (s.q * (a - s.x * c)) / (a * a + s.x * s.x - 2 * a * s.x * c) ** 1.5, 0);
}
/** 실전하가 구 쪽으로 끌리는 힘(kQ² 을 1 로) */
export const sphereForce = (a: number, d: number, grounded: boolean) => (a * d) / (d * d - a * a) ** 2 - (grounded ? 0 : a / d ** 3);

/** 유전체 평면: ratio = ε₂/ε₁. ∞ 는 도체. q1 은 ε₁ 쪽을 셈할 때의 영상전하, q2 는 ε₂ 쪽을 셈할 때 실전하 자리에 놓는 전하 */
export function dielectricImages(ratio: number): { q1: number; q2: number } {
  if (ratio === Infinity) return { q1: -1, q2: 2 };
  return { q1: (1 - ratio) / (1 + ratio), q2: (2 * ratio) / (1 + ratio) };
}

/** 전속선이 멀리서 축과 떨어진 거리(구의 반지름이 1). 평등 전계이므로 간격이 모두 같다 */
export const SEEDS = Array.from({ length: 12 }, (_, i) => (i - 5.5) * 0.3);

/** 평등 전계 속의 구: ratio = (구의 ε)/(둘레의 ε). ∞ 는 도체구 */
export function sphereInField(ratio: number): { kappa: number; e: number; d: number } {
  if (ratio === Infinity) return { kappa: 1, e: 0, d: 3 };
  return { kappa: (ratio - 1) / (ratio + 2), e: 3 / (ratio + 2), d: (3 * ratio) / (ratio + 2) };
}
/** 전속선의 함수(반지름 1 인 구). 값이 같은 점을 이으면 전속선이고, 2π 를 곱하면 축 둘레의 그 원을 지나는 전속에 비례한다 */
export function stream(ratio: number, z: number, rho: number): number {
  const { kappa, d } = sphereInField(ratio);
  const r = Math.hypot(z, rho);
  return r < 1 ? d * rho * rho : rho * rho * (1 + (2 * kappa) / r ** 3);
}
/** 멀리서 축에서 h 만큼 떨어져 들어오는 전속선이 자리 z 에서 지나는 높이. 함수값이 ρ 에 대해 늘기만 하므로 하나뿐이다 */
export function lineHeight(ratio: number, h: number, z: number): number {
  let [lo, hi] = [0, h + 2];
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (stream(ratio, z, mid) < h * h) lo = mid; else hi = mid;
  }
  return hi;
}

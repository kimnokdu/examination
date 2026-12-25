export type C = [number, number];
export const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const polarC = (r: number, deg: number): C => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
export const absC = (a: C) => Math.hypot(a[0], a[1]);
export const argC = (a: C) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;

/** 1차로 환산한 값(V₂′ = 1). 눈에 보이도록 강하와 여자전류를 실제보다 크게 잡았다 */
export const R = 0.11;
export const X = 0.18;
export const I_IRON = 0.12;
export const I_MAG = 0.3;

/**
 * 부하율 m, 역률각 theta(도, 지상 +)일 때의 벡터들. V₂′ 를 0°에 둔다.
 * E 는 여자 가지에 걸리는 전압(= −E₁), φ 는 E 보다 90° 늦다.
 */
export function phasors(m: number, theta: number) {
  const v2: C = [1, 0];
  const i2 = polarC(m, -theta);
  const dr2 = mul(i2, [R, 0]);
  const dx2 = mul(i2, [0, X]);
  const e = add(add(v2, dr2), dx2);
  const ea = argC(e);
  const fluxDeg = ea - 90;
  const i0 = add(polarC(I_IRON, ea), polarC(I_MAG, fluxDeg));
  const i1 = add(i0, i2);
  const dr1 = mul(i1, [R, 0]);
  const dx1 = mul(i1, [0, X]);
  const v1 = add(add(e, dr1), dx1);
  return { v2, i2, dr2, dx2, e, fluxDeg, i0, i1, dr1, dx1, v1 };
}

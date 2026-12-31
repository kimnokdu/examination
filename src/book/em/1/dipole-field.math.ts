/**
 * 먼 곳의 쌍극자(r ≫ δ). M/(4πε0) 를 1 로 놓는다. θ 는 모멘트(위쪽)에서 내려온 각(라디안).
 */
export const volt = (r: number, th: number) => Math.cos(th) / r ** 2;
export const radial = (r: number, th: number) => (2 * Math.cos(th)) / r ** 3;
export const polarPart = (r: number, th: number) => Math.sin(th) / r ** 3;
export const strength = (r: number, th: number) => Math.hypot(radial(r, th), polarPart(r, th));

/** 전기력선: r = c sin²θ */
export const lineRadius = (c: number, th: number) => c * Math.sin(th) ** 2;
/** 전위가 v(>0)인 면: r = √(cosθ / v), θ ≤ 90° */
export const skinRadius = (v: number, th: number) => Math.sqrt(Math.max(0, Math.cos(th)) / v);
/** 전기력선 r = c sin²θ 가운데 inner ≤ r ≤ outer 인 θ 의 구간들 */
export function lineSpans(c: number, inner: number, outer: number): [number, number][] {
  const from = Math.asin(Math.sqrt(inner / c));
  if (c <= outer) return [[from, Math.PI - from]];
  const to = Math.asin(Math.sqrt(outer / c));
  return [[from, to], [Math.PI - to, Math.PI - from]];
}

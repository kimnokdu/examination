/** 본문의 @check: 예제의 계산을 시험이 다시 해 본다. 각도 함수는 도(°)로 받는다 */
const D = Math.PI / 180;
const NAMES = {
  pi: Math.PI, e: Math.E, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log10: Math.log10, min: Math.min, max: Math.max,
  sin: (d: number) => Math.sin(d * D), cos: (d: number) => Math.cos(d * D), tan: (d: number) => Math.tan(d * D),
  asin: (v: number) => Math.asin(v) / D, acos: (v: number) => Math.acos(v) / D, atan: (v: number) => Math.atan(v) / D,
  sinr: Math.sin, cosr: Math.cos, hypot: Math.hypot, eps0: 8.8541878128e-12, mu0: 4e-7 * Math.PI,
};
export const evaluate = (expr: string): number => Number(new Function(...Object.keys(NAMES), `"use strict"; return (${expr.replace(/\^/g, '**')});`)(...Object.values(NAMES)));

/** 답에 적은 자릿수에서 반올림한 값과 같으면 맞다. '1.2e3'처럼 적어도 된다 */
export function agrees(expr: string, want: string): boolean {
  const w = Number(want);
  const m = /^-?\d*(?:\.(\d*))?(?:e([+-]?\d+))?$/i.exec(want.trim())!;
  const unit = 10 ** (Number(m[2] ?? 0) - (m[1]?.length ?? 0));
  const got = evaluate(expr);
  return Number.isFinite(got) && Math.abs(got - w) <= unit * 0.501 + Math.abs(w) * 1e-9;
}

/** 복소수와 페이저의 셈. 페이저는 크기가 실효값이고 각이 위상(도, 시계 반대 방향이 +)인 복소수다 */
export interface Complex { re: number; im: number }
export const DEG = Math.PI / 180;

export const complex = (re: number, im = 0): Complex => ({ re, im });
export const fromPolar = (mag: number, deg: number): Complex => ({ re: mag * Math.cos(deg * DEG), im: mag * Math.sin(deg * DEG) });
export const magnitude = (z: Complex) => Math.hypot(z.re, z.im);
/** 편각(도). −180 ~ 180 */
export const angleDeg = (z: Complex) => Math.atan2(z.im, z.re) / DEG;
export const addC = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const mulC = (a: Complex, b: Complex): Complex => ({ re: a.re * b.re - a.im * b.im, im: a.re * b.im + a.im * b.re });
export const conjugate = (z: Complex): Complex => ({ re: z.re, im: -z.im });
export const divC = (a: Complex, b: Complex): Complex => {
  const d = b.re * b.re + b.im * b.im;
  const n = mulC(a, conjugate(b));
  return { re: n.re / d, im: n.im / d };
};
/** 페이저(실효값)의 순시값. ωt 는 라디안 */
export const instantOf = (z: Complex, wt: number) => Math.SQRT2 * magnitude(z) * Math.sin(wt + angleDeg(z) * DEG);

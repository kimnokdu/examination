/** 교류 전력: 순시전력, 복소전력, 역률 개선, 최대 전력 전달 */
import { addC, complex, conjugate, DEG, magnitude, mulC, type Complex } from './complex.math';

/** S = V·I*. 실수부가 유효전력, 허수부가 무효전력(지상 +) */
export const complexPower = (v: Complex, i: Complex) => mulC(v, conjugate(i));
/** 전류가 θ 만큼 뒤질 때의 순시전력. wt 는 라디안, theta 는 도 */
export function instantPower(v: number, i: number, theta: number, wt: number) {
  const total = 2 * v * i * Math.sin(wt) * Math.sin(wt - theta * DEG);
  const active = v * i * Math.cos(theta * DEG) * (1 - Math.cos(2 * wt));
  const reactive = -v * i * Math.sin(theta * DEG) * Math.sin(2 * wt);
  return { total, active, reactive };
}
/** 지상 부하(P, 역률 pf)에 콘덴서 qc 를 병렬로 단 뒤의 값 */
export function corrected(p: number, pf: number, qc: number) {
  const q1 = p * Math.tan(Math.acos(pf));
  const q = q1 - qc;
  const s = Math.hypot(p, q);
  return { q1, s1: p / pf, q, s, pf: p / s };
}
/** 부하가 받는 전력 ÷ 내부 저항과 부하가 함께 쓰는 전력 */
export const loadEfficiency = (rg: number, rl: number) => rl / (rg + rl);
/** 전원(실효값 v, 내부 임피던스 rg + jxg)에서 부하 rl + jxl 이 받는 유효전력 */
export function loadPower(v: number, rg: number, xg: number, rl: number, xl: number) {
  const z = magnitude(addC(complex(rg, xg), complex(rl, xl)));
  return (v / z) ** 2 * rl;
}

/** 5-3절의 그림이 쓰는 식. 그림과 시험이 같은 식을 본다. */
import { abs, circuit, M, powers, syncOmega, syncRpm, type Machine } from './induction.math';

/** E₂ 가 일정하다고 본 2차 회로(토크 곡선의 모형). s_m = r2/x2 = 0.2 */
export const BASE = { E2: 100, r2: 0.2, x2: 1, Ns: 1800 };
const WS = (2 * Math.PI * BASE.Ns) / 60;

/** 2차 저항 r2 [Ω], 전압 배수 v 일 때 3상의 2차 값과 토크 */
export function rotorAt(s: number, r2: number, v = 1) {
  const { E2, x2 } = BASE;
  const I = s === 0 ? 0 : (v * E2) / Math.hypot(r2 / s, x2);
  const P2 = s === 0 ? 0 : (3 * I * I * r2) / s;
  return { I, pf: s === 0 ? 1 : r2 / s / Math.hypot(r2 / s, x2), P2, Pc2: s * P2, Po: (1 - s) * P2, T: P2 / WS, N: (1 - s) * BASE.Ns };
}

export const slipAtMax = (k: number) => (k * BASE.r2) / BASE.x2;
/** 원래(2차 저항 1배, 전압 100%)의 최대 토크를 100 으로 본 토크. k 는 2차 저항의 배수 */
export function torquePercent(s: number, k: number, v = 1) {
  const sm = slipAtMax(k);
  return s === 0 ? 0 : (100 * v * v * 2) / (s / sm + sm / s);
}

/** 간이 등가회로(여자 가지를 단자에 둔 것)의 토크 [N·m] */
export function simpleTorque(s: number, m: Machine = M) {
  const a = m.r1 + m.r2 / s;
  return (3 * m.V1 ** 2 * (m.r2 / s)) / (a * a + (m.x1 + m.x2) ** 2) / syncOmega(m);
}
export const simpleSm = (m: Machine = M) => m.r2 / Math.hypot(m.r1, m.x1 + m.x2);
/** 기동할 때 최대 토크를 내는 바깥 저항(1차로 환산) */
export const extForStart = (m: Machine = M) => Math.hypot(m.r1, m.x1 + m.x2) - m.r2;
export const simpleTmax = (m: Machine = M) => (3 * m.V1 ** 2) / (2 * syncOmega(m) * (m.r1 + Math.hypot(m.r1, m.x1 + m.x2)));

/** 운전 특성: 5-2 의 T형 등가회로에서 구한 값 */
export function running(s: number, m: Machine = M) {
  const c = circuit(s, m);
  const p = powers(s, m);
  const I1 = abs(c.I1);
  return { I1, pf: c.I1[0] / I1, eta: (100 * p.Po) / p.P1, T: p.P2 / syncOmega(m), N: (1 - s) * syncRpm(m) };
}
/** 그 모형의 최대 토크와 슬립, 그리고 부하 토크 load 와 만나는 슬립들 */
export function peak(m: Machine = M) {
  let [s, T] = [0, 0];
  for (let i = 1; i <= 10000; i++) { const t = running(i / 10000, m).T; if (t > T) [s, T] = [i / 10000, t]; }
  return { s, T };
}
export function meets(load: number, m: Machine = M) {
  const out: number[] = [];
  for (let i = 1; i < 10000; i++) {
    const [a, b] = [running(i / 10000, m).T - load, running((i + 1) / 10000, m).T - load];
    if (a === 0 || a * b < 0) out.push((i + 0.5) / 10000);
  }
  return out;
}

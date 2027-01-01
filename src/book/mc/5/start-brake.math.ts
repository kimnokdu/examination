/** 5-5절 기동과 제동의 식. 전동기 모형은 5-2, 5-3절의 것을 그대로 쓴다 */
import { compensator, reactor, STAR } from '../../pw/5/motor.math';
import { M, syncOmega } from './induction.math';
import { running } from './torque.math';

/* ── Y-Δ 기동 ── 권선 하나의 전압이 Δ 에서는 M.V1, Y 에서는 그 1/√3 */
const LOCKED = running(1);
export const RATED = running(0.035);
/** 속도의 비 n = N/Ns 에서 Δ 로 이었을 때의 토크[정격 = 1]와 선전류[Δ 직입의 기동전류 = 1] */
export function delta(n: number) {
  const r = running(1 - n);
  return { T: r.T / RATED.T, I: r.I1 / LOCKED.I1 };
}
/** 부하(송풍기처럼 빠를수록 무거워지는 것)의 토크[정격 = 1] */
export const load = (n: number) => 0.12 + 0.86 * n * n;
export const YDSIM = { period: 10, dt: 0.01, /** 관성에 해당하는 값: 속도 비의 변화율 = 남는 토크 × gain */ gain: 0.6 };

export interface Sample { n: number; I: number; star: boolean }
/** 타이머를 change 초에 두었을 때의 가속. change 가 Infinity 면 끝까지 Y, 0 이면 직입 */
export function accelerate(change: number): Sample[] {
  const out: Sample[] = [];
  let n = 0;
  for (let i = 0; i <= YDSIM.period / YDSIM.dt; i++) {
    const star = i * YDSIM.dt < change - 1e-9;
    const d = delta(Math.min(n, 0.999));
    const k = star ? STAR.current : 1;
    out.push({ n, I: d.I * k, star });
    n += YDSIM.gain * (d.T * (star ? STAR.torque : 1) - load(n)) * YDSIM.dt;
    n = Math.max(0, n);
  }
  return out;
}

/* ── 감압 기동 ── 직입을 1 로 본 값 */
export type Method = 'direct' | 'yd' | 'reactor' | 'comp' | 'soft';
export function startRatios(method: Method, a: number) {
  if (method === 'direct') return { voltage: 1, motor: 1, line: 1, torque: 1 };
  if (method === 'yd') return { voltage: STAR.winding, motor: STAR.winding, line: STAR.current, torque: STAR.torque };
  const r = method === 'comp' ? compensator(a) : reactor(a);
  return { voltage: a, motor: a, line: r.current, torque: r.torque };
}

/* ── 제동 ── 속도는 동기속도의 배 n, 토크는 처음 돌던 쪽이 + [N·m] */
export type Brake = 'motor' | 'regen' | 'plug' | 'dc';
/** 직류 제동의 모형: 멈춘 자계에 대한 회전자의 속도 비 n. xm 은 포화된 여자리액턴스, I1 은 직류를 같은 효과의 교류로 바꾼 값 */
export const DC = { xm: 4, I1: 55 };
export function brake(mode: Brake, n: number) {
  const ws = syncOmega(M);
  if (mode === 'dc') {
    const I2sq = (DC.I1 * DC.xm * n) ** 2 / (M.r2 ** 2 + (n * (M.x2 + DC.xm)) ** 2);
    const heat = 3 * I2sq * M.r2;
    return { T: n === 0 ? 0 : -heat / (n * ws), s: NaN, supply: 0, shaft: heat, heat };
  }
  const s = mode === 'plug' ? 1 + n : 1 - n;
  const T = (mode === 'plug' ? -1 : 1) * running(s).T;
  const P2 = running(s).T * ws;
  /* supply: 전원에서 공극을 건너 2차로 가는 전력(음수면 전원으로 돌아간다). shaft: 축에서 들어오는 기계적 동력. heat: 2차의 열 */
  return { T, s, supply: P2, shaft: -(1 - s) * P2, heat: s * P2 };
}
/** 역상으로 바꾼 뒤 속도 비 n 에서의 1차 전류[정격 = 1] */
export const plugCurrent = (n: number) => running(1 + n).I1 / RATED.I1;
/** 곡선을 그리는 범위 */
export const SPAN: Record<Brake, [number, number]> = { motor: [0, 1], regen: [1, 1.3], plug: [0, 1], dc: [0, 1] };
/** 막대의 범위. 전동과 회생은 토크가 0이 되는 동기속도를 비켜 간다 */
export const RANGE: Record<Brake, [number, number]> = { ...SPAN, motor: [0, 0.95], regen: [1.05, 1.3] };

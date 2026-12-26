/** 전동기 용량[kW]과 운전 회로의 상태. 접점, 코일, 전류는 모두 여기의 상태에서 나온다 */

/** 펌프: Q [m³/s], H [m] */
export const pumpKw = (q: number, h: number, k: number, eta: number) => (9.8 * q * h * k) / eta;
/** 권상기: 질량 M [t], 속도 V [m/min] */
export const hoistKw = (m: number, v: number, eta: number) => (m * v) / (6.12 * eta);
/** 송풍기: Q [m³/min], 풍압 H [mmAq] */
export const fanKw = (q: number, h: number, k: number, eta: number) => (q * h * k) / (6120 * eta);

/* 기동·정지 (자기유지) */
export interface RunState { on: boolean; off: boolean; trip: boolean; mc: boolean }
export const IDLE: RunState = { on: false, off: false, trip: false, mc: false };
/** 단추 하나를 누르거나 뗀다(과부하는 생기거나 복귀한다). 코일은 직전에 붙어 있었는지를 기억한다 */
export function toggle(s: RunState, key: 'on' | 'off' | 'trip'): RunState {
  const next = { ...s, [key]: !s[key] };
  return { ...next, mc: !next.off && !next.trip && (next.on || s.mc) };
}
export const run = (...keys: ('on' | 'off' | 'trip')[]) => keys.reduce(toggle, IDLE);
/** 전류가 흐르는 곳. 열린 접점이 하나라도 낀 길에는 흐르지 않는다 */
export function currents(s: RunState) {
  return {
    trunk: s.mc,
    button: s.mc && s.on,
    hold: s.mc,
    red: s.mc,
    green: !s.mc,
    main: s.mc,
  };
}

/* 정·역 운전 (인터록) */
export interface RevState { f: boolean; r: boolean; off: boolean; mcf: boolean; mcr: boolean }
export const REV_IDLE: RevState = { f: false, r: false, off: false, mcf: false, mcr: false };
export function revToggle(s: RevState, key: 'f' | 'r' | 'off'): RevState {
  const next = { ...s, [key]: !s[key] };
  const mcf = !next.off && (next.f || s.mcf) && !s.mcr;
  const mcr = !next.off && (next.r || s.mcr) && !mcf;
  return { ...next, mcf, mcr };
}
export const revRun = (...keys: ('f' | 'r' | 'off')[]) => keys.reduce(revToggle, REV_IDLE);
export type Phase = 'R' | 'S' | 'T';
/** 전동기 단자 U, V, W 에 닿은 상. 접촉기가 모두 떨어지면 null */
export const terminals = (s: RevState): [Phase, Phase, Phase] | null => (s.mcf ? ['R', 'S', 'T'] : s.mcr ? ['T', 'S', 'R'] : null);
/** 상의 차례에서 나오는 회전 방향: +1 정, −1 역, 0 정지 */
export function direction(s: RevState): 1 | -1 | 0 {
  const t = terminals(s);
  if (!t) return 0;
  const at = t.map((p) => 'RST'.indexOf(p));
  return (at[1] - at[0] + 3) % 3 === 1 ? 1 : -1;
}

/* Y-Δ 기동. 시간은 초 */
export const YD = { period: 12, press: 1, release: 1.8, setting: 6, gap: 0.4, stop: 10.6, stopEnd: 11.4 };
export interface YdState {
  on: boolean; off: boolean; mc: boolean;
  /** 타이머의 설정 시간이 지났는가 */
  done: boolean;
  mcy: boolean; mcd: boolean;
  /** MCY 의 접점이 아직 붙어 있는가(코일이 꺼진 뒤 잠깐) */
  yHeld: boolean;
  /** 타이머가 잰 시간 */
  elapsed: number;
}
export function starDelta(t: number): YdState {
  const on = t >= YD.press && t < YD.release;
  const off = t >= YD.stop && t < YD.stopEnd;
  const mc = t >= YD.press && t < YD.stop;
  const timeUp = YD.press + YD.setting;
  const done = mc && t >= timeUp;
  const mcy = mc && !done;
  const yHeld = mcy || (done && t < timeUp + YD.gap);
  const mcd = done && !yHeld;
  return { on, off, mc, done, mcy, mcd, yHeld, elapsed: mc ? Math.min(YD.setting, t - YD.press) : 0 };
}
/** Δ로 바로 기동할 때에 견준 Y 기동의 값 */
export const STAR = { winding: 1 / Math.sqrt(3), current: 1 / 3, torque: 1 / 3 };
/** 리액터 기동(전압 a배), 기동보상기(탭 a)의 전원 전류와 토크 비 */
export const reactor = (a: number) => ({ current: a, torque: a * a });
export const compensator = (a: number) => ({ current: a * a, torque: a * a });

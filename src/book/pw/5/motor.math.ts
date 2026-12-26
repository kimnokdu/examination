/** 전동기 용량[kW]과 운전 회로의 상태. 접점, 코일, 전류는 모두 여기의 상태에서 나온다 */

/** 펌프: Q [m³/s], H [m] */
export const pumpKw = (q: number, h: number, k: number, eta: number) => (9.8 * q * h * k) / eta;
/** 권상기: 질량 M [t], 속도 V [m/min]. 여유계수를 말하지 않으면 1 */
export const hoistKw = (m: number, v: number, eta: number, k = 1) => (m * v * k) / (6.12 * eta);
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

/* Y-Δ 기동. 시간은 초. drop 은 MCY 코일이 꺼지고 접점이 떨어지기까지, gap 은 MCD 코일이 켜지고 접점이 붙기까지 */
export const YD = { period: 12, press: 1, release: 1.8, setting: 6, drop: 0.4, gap: 0.4, stop: 10.6, stopEnd: 11.4 };
export type YdStage = 'off' | 'Y' | 'drop' | 'gap' | 'D';
export interface YdState {
  on: boolean; off: boolean; mc: boolean;
  /** 타이머의 설정 시간이 지났는가 */
  done: boolean;
  /** 코일 */
  mcy: boolean; mcd: boolean;
  /** 접점이 붙어 있는가. 주접점과 보조접점은 함께 움직인다 */
  yMain: boolean; dMain: boolean;
  stage: YdStage;
  /** 타이머가 잰 시간 */
  elapsed: number;
}
export function starDelta(t: number): YdState {
  const on = t >= YD.press && t < YD.release;
  const off = t >= YD.stop && t < YD.stopEnd;
  const mc = t >= YD.press && t < YD.stop;
  const timeUp = YD.press + YD.setting;
  const done = mc && t >= timeUp;
  const yMain = mc && t < timeUp + YD.drop;
  const dMain = mc && t >= timeUp + YD.drop + YD.gap;
  const mcy = mc && !done && !dMain;
  const mcd = done && !yMain;
  const stage: YdStage = !mc ? 'off' : mcy ? 'Y' : yMain ? 'drop' : dMain ? 'D' : 'gap';
  return { on, off, mc, done, mcy, mcd, yMain, dMain, stage, elapsed: mc ? Math.min(YD.setting, t - YD.press) : 0 };
}

export type Pt = [number, number];
export type YdCoil = 'MC' | 'T' | 'MCY' | 'MCD';
/** 조작회로의 한 토막. pts 의 처음이 전원 쪽이다. 코일 아래의 선은 ret */
export interface Branch { id: string; pts: Pt[]; closed: boolean; coil?: YdCoil; ret?: YdCoil }
export const YD_SOURCE: Pt = [48, 8];

/** 조작회로의 배선과 접점. 그림은 이 좌표대로 그린다 */
export function ydBranches(s: YdState): Branch[] {
  const w = (id: string, ...pts: Pt[]): Branch => ({ id, pts, closed: true });
  const sw = (id: string, x: number, y: number, closed: boolean): Branch => ({ id, pts: [[x, y - 10], [x, y + 10]], closed });
  const coil = (c: YdCoil, x: number): Branch[] => [{ id: c, pts: [[x, 169], [x, 203]], closed: true, coil: c }, { id: `${c}.ret`, pts: [[x, 203], [x, 212]], closed: true, ret: c }];
  return [
    w('w1', [48, 8], [48, 24]), sw('stop', 48, 34, !s.off), w('w2', [48, 44], [48, 56]),
    w('w3', [48, 56], [48, 68]), sw('start', 48, 78, s.on), w('w4', [48, 88], [48, 102]),
    w('w5', [48, 56], [100, 56], [100, 68]), sw('mca', 100, 78, s.mc), w('w6', [100, 88], [100, 102]),
    w('w7', [100, 102], [48, 102]), w('w8', [100, 102], [140, 102]),
    w('toMC', [48, 102], [48, 169]), ...coil('MC', 48),
    w('toT', [140, 102], [140, 169]), ...coil('T', 140),
    w('w9', [140, 102], [216, 102]),
    w('y1', [216, 102], [216, 114]), sw('tb', 216, 124, !s.done), w('y2', [216, 134], [216, 144]), sw('mcdb', 216, 154, !s.dMain), w('y3', [216, 164], [216, 169]), ...coil('MCY', 216),
    w('d1', [216, 102], [300, 102], [300, 114]), sw('ta', 300, 124, s.done), w('d2', [300, 134], [300, 144]), sw('mcyb', 300, 154, !s.yMain), w('d3', [300, 164], [300, 169]), ...coil('MCD', 300),
  ];
}

/** 전원에서 켜진 코일까지 닫힌 길 위에 있는 토막만 전류가 흐른다 */
export function ydCurrent(branches: Branch[]) {
  const key = (p: Pt) => p.join(',');
  const live = new Set<string>();
  const coils = new Set<YdCoil>();
  const walk = (node: string, seen: Set<string>, path: string[]) => {
    for (const b of branches) {
      if (!b.closed || b.ret) continue;
      const [a, z] = [key(b.pts[0]), key(b.pts[b.pts.length - 1])];
      const next = a === node ? z : z === node ? a : null;
      if (next === null || seen.has(next)) continue;
      if (b.coil) { coils.add(b.coil); for (const id of [...path, b.id]) live.add(id); }
      else walk(next, new Set(seen).add(next), [...path, b.id]);
    }
  };
  walk(key(YD_SOURCE), new Set([key(YD_SOURCE)]), []);
  for (const b of branches) if (b.ret && coils.has(b.ret)) live.add(b.id);
  return { live, coils };
}
/** Δ로 바로 기동할 때에 견준 Y 기동의 값 */
export const STAR = { winding: 1 / Math.sqrt(3), current: 1 / 3, torque: 1 / 3 };
/** 리액터 기동(전압 a배), 기동보상기(탭 a)의 전원 전류와 토크 비 */
export const reactor = (a: number) => ({ current: a, torque: a * a });
export const compensator = (a: number) => ({ current: a * a, torque: a * a });

/** 6-3절의 셈: 겹친 보호 구간, 비율차동, 변압기 변류기 결선, 거리계전의 3단, 병행 2회선의 방향 */

/* 보호 구간 */

/** 고장점: 모선 쪽에서 선로 쪽으로 1~5. 3이 차단기 자리(두 변류기 사이)다 */
export const SPOTS = ['모선', '차단기 왼쪽', '차단기 속', '차단기 오른쪽', '선로'] as const;
export interface Zones { bus: boolean; line: boolean }
/**
 * 구간의 경계는 변류기다. 겹치게 두면 모선 구간은 차단기 너머의 변류기까지, 선로 구간은 앞의 변류기부터다.
 * 겹치지 않고 사이를 띄우면 차단기 자리는 어느 구간에도 없다.
 * 자리: 모선(1) · 왼쪽 변류기 · 2 · 차단기(3) · 4 · 오른쪽 변류기 · 선로(5)
 */
export function zonesAt(spot: number, overlap: boolean): Zones {
  if (overlap) return { bus: spot <= 4, line: spot >= 2 };
  return { bus: spot <= 1, line: spot >= 5 };
}

/* 비율차동 */

export const MIN_PICK = 0.3;
export const SLOPE = 0.3;
export interface Diff { i1: number; i2: number; id: number; ir: number; limit: number; ratio: boolean; plain: boolean }
/**
 * through: 흐르는 전류(정격의 배수), err: 한쪽 변류기가 덜 내놓는 몫(0~1), inside: 고장이 두 변류기 사이.
 * i1 은 보호 구간으로 들어가는 쪽, i2 는 나오는 쪽이 +. 안쪽 고장은 왼쪽 전원에서만 온다고 본다
 */
export function diff(through: number, err: number, inside: boolean): Diff {
  const i1 = through;
  const i2 = inside ? 0 : through * (1 - err);
  const id = Math.abs(i1 - i2);
  const ir = (Math.abs(i1) + Math.abs(i2)) / 2;
  const limit = Math.max(MIN_PICK, SLOPE * ir);
  return { i1, i2, id, ir, limit, ratio: id > limit + 1e-9, plain: id > MIN_PICK + 1e-9 };
}
/** 그림의 때(0~1)에 따른 상태: 0.5에서 차단기가 연다. 열리면 전류가 없다 */
export const TRIP_AT = 0.5;
export function diffAt(phase: number, through: number, err: number, inside: boolean, rule: 'ratio' | 'plain') {
  const d = diff(through, err, inside);
  const trip = d[rule];
  const open = trip && phase >= TRIP_AT;
  return { ...d, trip, open, shown: open ? { i1: 0, i2: 0, id: 0 } : { i1: d.i1, i2: d.i2, id: d.id } };
}

/* 변압기 Y-Δ 의 변류기 결선 */

export type C = [number, number];
const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const times = (a: C, k: number): C => [a[0] * k, a[1] * k];
export const size = (a: C) => Math.hypot(...a);
const at = (deg: number): C => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
export type Load = 'load' | 'ground';
/**
 * 계전기 a상에 오는 두 전류. 크기는 바른 결선의 부하 때를 1로 맞췄다(변류비로 √3을 맞춘 뒤).
 * Y 권선 A, B, C 의 전류를 넣으면 Δ 쪽 선전류 a 는 (I_A − I_C)에 비례한다(Y-Δ, 30° 뒤짐).
 * ground 는 Y 쪽 바깥의 지락: 영상분만 흘러 세 상이 같고 Δ 선로에는 나오지 않는다.
 */
export function relayCurrents(load: Load, right: boolean): { yside: C; dside: C; id: number; ir: number } {
  const [ia, ic]: [C, C] = load === 'load' ? [at(0), at(120)] : [at(0), at(0)];
  const line = times(sub(ia, ic), 1 / Math.sqrt(3));
  const yside = right ? line : ia;
  const dside = line;
  return { yside, dside, id: size(sub(yside, dside)), ir: (size(yside) + size(dside)) / 2 };
}

/** 변압기 예제의 2차 전류(A): 3상 용량 kVA, 선간전압 kV, 변류비, Δ 결선이면 √3배 */
export const ctOut = (kva: number, kv: number, ratio: number, delta: boolean) => (kva / (Math.sqrt(3) * kv) / ratio) * (delta ? Math.sqrt(3) : 1);

/* 거리계전: 전원 A ─ AB ─ B ─ BC ─ C ─ 그 너머. 값은 선로의 임피던스(Ω) */

export const AB = 10;
export const BC = 10;
export const ZONE_TIME = [0.05, 0.4, 1.5] as const;
export const REACH = { a: [8, 15, 22], b: [8, 14, 18] } as const;
/** 차단기가 신호를 받고 여는 데 걸리는 시간은 동작 시간에 넣었다 */
export const DIST_SPAN = 2;
/** 계전기에서 본 임피던스 z 가 몇 단에 드는가. 뒤쪽이거나 닿지 않으면 0 */
export function zoneOf(z: number, reach: readonly number[]): 0 | 1 | 2 | 3 {
  if (z <= 0) return 0;
  const i = reach.findIndex((r) => z <= r);
  return (i + 1) as 0 | 1 | 2 | 3;
}
export interface Dist {
  za: number; zb: number | null;
  zoneA: 0 | 1 | 2 | 3; zoneB: 0 | 1 | 2 | 3;
  /** 차단기가 여는 때(초). 열지 않으면 null */
  openA: number | null; openB: number | null;
  /** 지금 열려 있는가, 고장 전류가 흐르는가 */
  aOpen: boolean; bOpen: boolean; flowing: boolean;
}
/** x 는 A 모선에서 고장점까지의 임피던스. bFail 이면 B 차단기가 열리지 않는다 */
export function distance(x: number, t: number, bFail: boolean): Dist {
  const zoneA = zoneOf(x, REACH.a);
  const zb = x > AB ? x - AB : null;
  const zoneB = zb === null ? 0 : zoneOf(zb, REACH.b);
  const tb = zoneB && !bFail ? ZONE_TIME[zoneB - 1] : null;
  const ta = zoneA ? ZONE_TIME[zoneA - 1] : null;
  // 앞의 차단기가 먼저 열리면 뒤의 계전기는 전류가 사라져 되돌아간다
  const openB = tb !== null && (ta === null || tb < ta) ? tb : null;
  const openA = ta !== null && (openB === null || ta <= openB) ? ta : null;
  const bOpen = openB !== null && t >= openB;
  const aOpen = openA !== null && t >= openA;
  return { za: x, zb, zoneA, zoneB, openA, openB, aOpen, bOpen, flowing: !aOpen && !bOpen };
}
/** mho 원: 원점을 지나고 지름이 reach, 방향이 선로각인 원 안인가 */
export const LINE_ANGLE = 75;
export function inMho(r: number, x: number, reach: number): boolean {
  const [cr, cx] = times(at(LINE_ANGLE), reach / 2);
  return Math.hypot(r - cr, x - cx) <= reach / 2 + 1e-9;
}

/* 병행 2회선. 모선 M(전원)과 모선 N, 1호선 위의 고장. a 는 M 에서 고장점까지(선로 길이 = 1) */

export const SOURCE_Z = 0.2;
export const PAR_TIME = { n: 0.1, m: 0.5 } as const;
export const PAR_SPAN = 0.8;
export interface Par {
  /** 차단기 1(M, 1호선) 2(N, 1호선) 3(M, 2호선) 4(N, 2호선)를 지나는 전류. 모선에서 선로로 들어가는 쪽이 + */
  i: [number, number, number, number];
  open: [boolean, boolean, boolean, boolean];
  fault: number;
}
/** directional: N 쪽 계전기가 방향을 본다. 보지 않으면 크기가 같은 2와 4가 함께 연다 */
export function parallel(a: number, t: number, directional: boolean): Par {
  const tripped = t >= PAR_TIME.n;
  const open2 = tripped;
  const open4 = tripped && !directional;
  const open1 = t >= PAR_TIME.m;
  // 고장점까지의 길: 1호선으로 곧장(a), 또는 2호선을 돌아 N 에서 1호선을 거꾸로(2 − a)
  const direct = open1 ? Infinity : a;
  const round = open2 || open4 ? Infinity : 2 - a;
  const z = 1 / (1 / direct + 1 / round);
  const total = Number.isFinite(z) ? 1 / (SOURCE_Z + z) : 0;
  const i1 = Number.isFinite(direct) ? (total * z) / direct : 0;
  const via = Number.isFinite(round) ? (total * z) / round : 0;
  return { i: [i1, via, via, via === 0 ? 0 : -via], open: [open1, open2, false, open4], fault: total };
}

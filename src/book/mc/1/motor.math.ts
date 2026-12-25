/**
 * 직류전동기의 셈. 방향의 약속은 dc-emf.math, armature-reaction.math 와 같다
 * (자속을 뒤집지 않았으면 N극이 왼쪽, 각은 x축에서 반시계).
 */
import { currentSign, mainMmf } from './armature-reaction.math';

/* ── 도체가 받는 힘 (motor-force) ── */
export const BARS = 16;
export const barAngle = (k: number) => 11.25 + (360 / BARS) * k;
export interface Drive {
  /** 전원의 극성. −1 이면 전기자 전류를 뒤집은 것 */
  supply: 1 | -1;
  /** 계자의 극성. −1 이면 N극이 오른쪽 */
  field: 1 | -1;
  commutator: boolean;
}
/** 공극의 자속밀도(전기자에서 바깥으로 나가는 쪽이 +). 자극 밑이 1 */
export const radialField = (deg: number, field: 1 | -1) => field * mainMmf(deg);
/**
 * 전기자가 phi 도 돌았을 때 k 번 도체의 전류(앞쪽이 +).
 * 정류자가 있으면 지금 있는 자리가, 없으면 처음 있던 자리가 방향을 정한다.
 */
export const barCurrent = (k: number, phi: number, d: Drive) => d.supply * currentSign(barAngle(k) + (d.commutator ? phi : 0), 'motor');
/** 도체가 둘레를 따라 받는 힘(시계 반대 방향이 +). l × B 는 i ẑ × B r̂ = iB θ̂ */
export const barForce = (k: number, phi: number, d: Drive) => barCurrent(k, phi, d) * radialField(barAngle(k) + phi, d.field);
const sumAt = (phi: number, d: Drive) => { let s = 0; for (let k = 0; k < BARS; k++) s += barForce(k, phi, d); return s; };
const UNIT = sumAt(0, { supply: 1, field: 1, commutator: true });
/** 합한 토크. 정류자가 있고 처음 자리일 때의 크기가 1 */
export const netTorque = (phi: number, d: Drive) => sumAt(phi, d) / UNIT;
/** 정류자가 있는 전동기가 도는 쪽. +1 은 시계 반대 방향 */
export const spinOf = (d: Pick<Drive, 'supply' | 'field'>) => (d.supply * d.field) as 1 | -1;

/** 3D 그림이 한 바퀴 도는 시간(초) */
export const SPIN_TIME = 8;
/** 때 t 에 전기자가 돈 각. 정류자가 없으면 손으로 시계 반대 방향으로 돌려 본다 */
export const turned = (t: number, d: Drive) => (d.commutator ? spinOf(d) : 1) * ((360 * t) / SPIN_TIME);

/* ── 역기전력 (back-emf). 자속이 일정한 타여자 전동기 하나 ── */
export const BENCH = { V: 220, Ra: 0.5, ke: 0.2, rated: 20 };
export const benchNoLoad = BENCH.V / BENCH.ke;
export function bench(N: number) {
  const E = BENCH.ke * N;
  const Ia = (BENCH.V - E) / BENCH.Ra;
  return { E, Ia, drop: BENCH.V - E, T: (E === 0 ? (BENCH.ke * 60) / (2 * Math.PI) : E / ((2 * Math.PI * N) / 60)) * Ia };
}

/* ── 특성곡선 (motor-curves, motor-run) ── */
export type Kind = 'shunt' | 'series' | 'cumulative' | 'differential';
/** 정격전류에서 전기자와 직렬계자의 저항이 잃는 전압의 몫. 네 전동기를 같게 두었다 */
export const DROP = 0.1;
/** 1극당 자속. 정격전류(i = 1)일 때가 1. 철은 포화하지 않고 전기자 반작용은 없다고 본다 */
export function flux(kind: Kind, i: number): number {
  if (kind === 'series') return i;
  if (kind === 'cumulative') return 0.6 + 0.4 * i; // 분권계자 0.6, 직권계자 0.4
  if (kind === 'differential') return 1.2 - 0.2 * i; // 직권계자가 깎는다
  return 1;
}
/** 속도 N = (V − I_a R)/(Kφ). 정격이 1 */
export const speed = (kind: Kind, i: number) => (1 - DROP * i) / ((1 - DROP) * flux(kind, i));
/** 토크 T = Kφ I_a. 정격이 1 */
export const torque = (kind: Kind, i: number) => flux(kind, i) * i;
/** 그 토크를 내는 전류(토크가 늘어나는 범위에서) */
export function currentFor(kind: Kind, T: number): number {
  let [lo, hi] = [0, 2.5];
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (torque(kind, m) < T) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** 속도변동률 [%]: 무부하 속도 n0, 정격 속도 nn */
export const speedRegulation = (n0: number, nn: number) => ((n0 - nn) / nn) * 100;

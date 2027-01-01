/** 5-6절 속도제어의 식 */
import { M, syncRpm, type Machine } from './induction.math';
import { simpleSm, simpleTmax, simpleTorque } from './torque.math';

/* ── 주파수 제어 ── 60 Hz 가 기준. 리액턴스는 주파수에 비례한다 */
export type VMode = 'vf' | 'fixed';
export function machineAt(f: number, mode: VMode): Machine {
  const k = f / M.f;
  return { ...M, f, V1: mode === 'vf' ? M.V1 * Math.min(1, k) : M.V1, x1: M.x1 * k, x2: M.x2 * k };
}
export function atFrequency(f: number, mode: VMode) {
  const m = machineAt(f, mode);
  return {
    V: m.V1, Ns: syncRpm(m), flux: m.V1 / f / (M.V1 / M.f), Tmax: simpleTmax(m), Nm: (1 - simpleSm(m)) * syncRpm(m),
    torque: (rpm: number) => { const s = 1 - rpm / syncRpm(m); return s <= 0 ? 0 : simpleTorque(s, m); },
  };
}

/* ── 극수 변환 ──
 * a상 코일 둘. 코일 1은 0°~90°, 코일 2는 180°~270° 에 걸쳐 있다(각은 둘레의 기계각).
 * 도체의 전류 방향 +1 은 나오는 쪽. 같은 방향이면 4극, 코일 2를 뒤집으면 2극이 된다 */
export type Poles = 2 | 4;
export function conductors(p: Poles): [number, number][] {
  const c2 = p === 4 ? 1 : -1;
  return [[0, 1], [90, -1], [180, c2], [270, -c2]];
}
/** 둘레각 deg 에서 공극의 기자력(코일 하나의 값이 1). 평균은 0 */
export function mmf(deg: number, p: Poles) {
  const a = ((deg % 360) + 360) % 360;
  const c1 = a < 90 ? 1 : 0;
  const c2 = a >= 180 && a < 270 ? 1 : 0;
  return p === 4 ? c1 + c2 - 0.5 : c1 - c2;
}

/* ── 2차 전력의 행방 ── 2차 입력 P2 = 10 kW 로 고정(손실은 무시) */
export type Slip = 'resistor' | 'scherbius' | 'kramer';
export const P2 = 10;
export function slipPower(way: Slip, s: number) {
  const slip = s * P2;
  const motor = P2 - slip;
  const heat = way === 'resistor' ? slip : 0;
  const back = way === 'scherbius' ? slip : 0;
  const helper = way === 'kramer' ? slip : 0;
  const shaft = motor + helper;
  /* 토크는 동기속도에서 2차 입력 10 kW 를 낼 때를 1 로 본 값 */
  return { slip, motor, heat, back, helper, shaft, fromGrid: P2 - back, efficiency: shaft / (P2 - back), torque: shaft / P2 / (1 - s) };
}

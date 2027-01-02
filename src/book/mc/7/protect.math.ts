/** 부흐홀츠계전기, 배선용차단기의 움직임과 열동 특성. q 는 한 장면의 진행(0~1) */
const ramp = (q: number, a: number, b: number) => Math.max(0, Math.min(1, (q - a) / (b - a)));
const ease = (x: number) => x * x * (3 - 2 * x);

/* 부흐홀츠계전기 */

export type Fault = 'none' | 'gas' | 'surge' | 'leak';
/** 기름이 가득 찼을 때의 면과 두 부표가 멈춤쇠에 걸려 떠 있는 높이 */
export const FULL = 0.82;
export const UP_REST = 0.56;
export const LOW_REST = -0.22;
/** 부표가 이만큼 내려오면 접점이 붙는다 */
export const DROP = 0.16;
/** 흐름판이 이 각(도)을 넘으면 접점이 붙는다 */
export const FLAP_TRIP = 30;
export interface Buchholz { level: number; upper: number; lower: number; flap: number; flow: number; alarm: boolean; trip: boolean }
/** 트립은 차단기를 열고 나면 되돌아가지 않으므로, 흐름이 그친 뒤에도 켜 둔다 */
export function buchholz(fault: Fault, q: number): Buchholz {
  const level = fault === 'gas' ? FULL - 0.56 * ramp(q, 0.12, 0.85) : fault === 'leak' ? FULL - 1.36 * ramp(q, 0.05, 0.9) : FULL;
  // 부표는 기름 면을 따라 내려오되 멈춤쇠 사이에서만 움직인다
  const upper = Math.max(0.08, Math.min(UP_REST, level));
  const lower = Math.min(LOW_REST, level);
  const flow = fault === 'surge' ? ease(ramp(q, 0.2, 0.28)) * (1 - ease(ramp(q, 0.6, 0.8))) : 0;
  const flap = 55 * flow;
  return { level, upper, lower, flap, flow, alarm: upper <= UP_REST - DROP, trip: lower <= LOW_REST - DROP || flap >= FLAP_TRIP || (fault === 'surge' && q > 0.28) };
}

/* 배선용차단기 */

export type MccbMode = 'on' | 'over' | 'short' | 'reset';
export interface Mccb {
  /** 흐르는 전류(정격의 배수) */
  current: number;
  /** 바이메탈이 휜 정도(1 이면 걸쇠를 민다), 철편이 끌린 정도, 걸쇠가 들린 정도, 접점이 벌어진 정도 */
  heat: number; magnet: number; latch: number; gap: number;
  /** 손잡이: 1 켜짐, 0 가운데(트립), −1 꺼짐 */
  handle: number;
  arc: boolean;
}
export const OVER_TRIP = 0.62;
export const SHORT_TRIP = 0.3;
export function mccb(mode: MccbMode, q: number): Mccb {
  if (mode === 'on') return { current: 1, heat: 0.3, magnet: 0, latch: 0, gap: 0, handle: 1, arc: false };
  if (mode === 'over') {
    const gap = ease(ramp(q, OVER_TRIP + 0.02, OVER_TRIP + 0.08));
    const arc = gap > 0 && gap < 0.8;
    const heat = q < OVER_TRIP ? 0.3 + 0.7 * (1 - Math.exp(-3 * q)) / (1 - Math.exp(-3 * OVER_TRIP)) : Math.exp(-2.2 * (q - OVER_TRIP));
    return { current: gap === 0 || arc ? 2 : 0, heat, magnet: 0, latch: ease(ramp(q, OVER_TRIP - 0.02, OVER_TRIP + 0.02)), gap, handle: 1 - ease(ramp(q, OVER_TRIP + 0.03, OVER_TRIP + 0.1)), arc };
  }
  if (mode === 'short') {
    const gap = ease(ramp(q, SHORT_TRIP + 0.02, SHORT_TRIP + 0.14));
    const arc = gap > 0 && gap < 0.9;
    const fault = q >= 0.2;
    const live = gap === 0 || arc;
    return { current: !live ? 0 : fault ? 20 : 1, heat: fault ? 0.34 : 0.3, magnet: fault && live ? ease(ramp(q, 0.2, 0.28)) : 1 - ease(ramp(q, SHORT_TRIP + 0.14, SHORT_TRIP + 0.2)) - (fault ? 0 : 1), latch: ease(ramp(q, 0.26, SHORT_TRIP)), gap, handle: 1 - ease(ramp(q, SHORT_TRIP + 0.04, SHORT_TRIP + 0.16)), arc };
  }
  // 손잡이를 먼저 꺼짐까지 내려 걸쇠를 건 뒤에 올린다
  const off = ease(ramp(q, 0.1, 0.35));
  const up = ease(ramp(q, 0.5, 0.75));
  const gap = 1 - ease(ramp(q, 0.66, 0.75));
  return { current: gap === 0 ? 1 : 0, heat: gap === 0 ? 0.1 : 0, magnet: 0, latch: 1 - off, gap, handle: -off + 2 * up, arc: false };
}

/* 열동 특성. 전류는 정격의 배수 */

/** 바이메탈의 열 시정수(초), 오래 흘러도 동작하지 않는 한계, 순시 동작값과 그 시간 */
export const HEAT_TAU = 150;
export const LIMIT = 1.15;
export const INSTANT = 10;
export const INSTANT_TIME = 0.02;
/** 열로 동작하는 시간. before 는 그 전에 오래 흐르던 전류. 동작하지 않으면 Infinity */
export const thermalTime = (i: number, before = 0) => (i <= LIMIT ? Infinity : HEAT_TAU * Math.log((i * i - before * before) / (i * i - LIMIT * LIMIT)));
export const tripTime = (i: number, before = 0) => (i >= INSTANT ? INSTANT_TIME : thermalTime(i, before));

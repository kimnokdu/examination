import { nextStandardSize, peMinSize } from '../../../visuals/math/kec';

/** KEC 142.2, 142.3 의 치수 [m] */
export const EARTH = {
  /** 고압 이상과 변압기 중성점 접지의 접지극 매설 깊이(지표면에서, 이상) */
  depth: 0.75,
  /** 철주 등 금속체를 따라 시설할 때 접지극을 그 금속체에서 떼는 거리(이상) */
  apart: 1,
  /** 위 거리를 두지 않아도 되는 경우: 철주의 밑면에서 이만큼 더 깊이(이상) */
  under: 0.3,
  /** 접지도체를 덮는 범위: 지하 0.75 m ~ 지표상 2 m */
  coverTop: 2,
} as const;

/** 접지극 자리가 거리 조건에 맞는가. side: 금속체와의 수평 거리, top: 접지극 윗끝의 깊이, base: 철주 밑면의 깊이(모두 m) */
export const apartOk = (side: number, top: number, base: number): boolean => top >= base + EARTH.under - 1e-9 || side >= EARTH.apart - 1e-9;

export type Use = 'low' | 'high' | 'neutral' | 'movable';
export type NeutralCase = 'normal' | 'upTo7' | 'multi25';
export type MovableCase = 'cord' | 'flex' | 'high';

/** KEC 142.3.1 의 1: 접지도체의 최소 단면적 [mm²] */
export function baseMin(high: boolean, lightning: boolean, metal: 'cu' | 'fe'): number {
  if (metal === 'fe') return 50;
  return lightning || high ? 16 : 6;
}
/** KEC 142.3.1 의 4 나: 중성점 접지용 [mm², 연동선] */
export const neutralMin = (c: NeutralCase): number => (c === 'normal' ? 16 : 6);
/** KEC 142.3.1 의 4 다: 이동하여 사용하는 기기 [mm²] */
export const movableMin = (c: MovableCase): number => (c === 'cord' ? 0.75 : c === 'flex' ? 1.5 : 10);

export type Range = 'le16' | 'le35' | 'gt35';
/** 표 142.3-1 의 어느 줄인가 */
export const peRange = (s: number): Range => (s <= 16 ? 'le16' : s <= 35 ? 'le35' : 'gt35');
/** 표 142.3-1. ratio 는 k₁/k₂ (같은 재질이면 1) */
export const peTable = (s: number, ratio = 1): number => ratio * peMinSize(s);
/** S = √(I²t)/k [mm²]. 차단시간이 5초 이하일 때만 쓴다 */
export function peByHeat(amps: number, seconds: number, k: number): number | null {
  return seconds <= 5 ? Math.sqrt(amps * amps * seconds) / k : null;
}
export { nextStandardSize };

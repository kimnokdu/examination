/** 3-5: 특고압 기계기구의 울타리(KEC 341.4)와 고압 퓨즈(341.10) */
import { steps } from './heights.math';

/** 울타리 높이 + 울타리에서 충전부분까지의 거리의 합계, 또는 충전부분의 지표상 높이 [m] (표 341.4-1) */
export function fenceSum(kv: number): number {
  if (kv <= 35) return 5;
  if (kv <= 160) return 6;
  return Math.round((6 + steps(kv, 160) * 0.12) * 100) / 100;
}
/** 울타리 높이 h [m] 일 때 울타리에서 충전부분까지 띄워야 하는 거리 [m] */
export const minDistance = (kv: number, h: number) => Math.round((fenceSum(kv) - h) * 100) / 100;
export const fenceOk = (kv: number, h: number, x: number) => h + x >= fenceSum(kv) - 1e-9;

export type FuseKind = 'packed' | 'open';
/** 견디는 전류의 배수, 2배 전류에서 끊어져야 하는 시간 [분] */
export const FUSE: Record<FuseKind, { hold: number; minutes: number }> = { packed: { hold: 1.3, minutes: 120 }, open: { hold: 1.25, minutes: 2 } };
export const fuseCurrents = (kind: FuseKind, rated: number) => ({ hold: FUSE[kind].hold * rated, blow: 2 * rated });

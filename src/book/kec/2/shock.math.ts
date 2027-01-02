/** 감전에 대한 보호(2-2)의 값. 2-1 의 보기 값(220 V, 16 A, 30 mA)을 그대로 쓴다 */
import { RCD, U0 } from './fault.math';

/** 표 211.2-1: 32 A 이하 분기회로의 최대차단시간[초]. null 은 표에 값이 없다(비고1). 차례는 대지전압 구간 50~120, 120~230, 230~400, 400 V 초과 */
export const MAX_TIME = {
  TN: { ac: [0.8, 0.4, 0.2, 0.1], dc: [null, 5, 0.4, 0.1] },
  TT: { ac: [0.3, 0.2, 0.07, 0.04], dc: [null, 0.4, 0.2, 0.1] },
} as const;

/** 대지전압[V]이 드는 구간. 50 V 이하는 −1 */
export const band = (u0: number) => (u0 <= 50 ? -1 : u0 <= 120 ? 0 : u0 <= 230 ? 1 : u0 <= 400 ? 2 : 3);

/** 16 A 배선차단기의 순시트립 범위 위 끝(표 212.3-3: B 5, C 10, D 20 배). 이 전류면 순시 범위를 넘겨 곧바로 끊는다고 보았다 */
export const IN = 16;
export const TYPES = ['B', 'C', 'D'] as const;
export type Curve = (typeof TYPES)[number];
export const MULTIPLE: Record<Curve, number> = { B: 5, C: 10, D: 20 };

export interface Trip {
  /** 곧바로 끊게 하는 전류 I_a[A] */
  ia: number;
  /** 고장전류 U0/Z_s[A] */
  current: number;
  /** Z_s × I_a[V] */
  product: number;
  /** 조건을 만족하는 가장 큰 Z_s[Ω] */
  zMax: number;
  ok: boolean;
}

export function trip(curve: Curve, zs: number): Trip {
  const ia = MULTIPLE[curve] * IN;
  const product = Math.round(zs * ia * 1e6) / 1e6;
  return { ia, current: U0 / zs, product, zMax: U0 / ia, ok: product <= U0 };
}

/** 누전차단기 그림의 한 바퀴: 앞 40 %는 정상, 다음 40 %는 누설, 끝 20 %는 끊긴 뒤 */
export const LEAK_AT = 0.4;
export const TRIP_AT = 0.8;
export const CYCLES = 5;
/** 부하 전류와 누설전류(실효값)[A] */
export const LOAD = 10;
export const LEAK = RCD;

/** ground: 대지로 새는 지락. both: 사람이 두 선에 함께 닿음(전류가 두 선으로 드나든다) */
export type Path = 'ground' | 'both';
export type Phase = 'normal' | 'leak' | 'after';

export interface Zct {
  phase: Phase;
  open: boolean;
  /** L 로 부하 쪽으로 가는 전류와 N 으로 돌아오는 전류의 실효값[A] */
  rmsL: number;
  rmsN: number;
  /** 그 순간의 전류[A]. L 은 부하 쪽이, N 은 전원 쪽이 양 */
  iL: number;
  iN: number;
  /** 영상변류기가 느끼는 합 i_L − i_N[A] */
  residual: number;
}

/** q: 한 바퀴에서 지난 몫(0~1) */
export function zct(q: number, path: Path): Zct {
  const phase: Phase = q < LEAK_AT ? 'normal' : q < TRIP_AT ? 'leak' : 'after';
  const open = phase === 'after' && path === 'ground';
  const leaking = phase !== 'normal';
  const rmsL = open ? 0 : LOAD + (leaking ? LEAK : 0);
  const rmsN = open ? 0 : LOAD + (leaking && path === 'both' ? LEAK : 0);
  const s = Math.SQRT2 * Math.cos(2 * Math.PI * CYCLES * q);
  return { phase, open, rmsL, rmsN, iL: rmsL * s, iN: rmsN * s, residual: (rmsL - rmsN) * s || 0 };
}

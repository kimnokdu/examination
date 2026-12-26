/** 낙차를 얻는 네 방식의 옆모습. 높이는 m, 가로 자리는 0~100 의 눈금 */
export type HeadKind = 'channel' | 'dam' | 'both' | 'divert';

/** 흐르는 강바닥의 높이: 아래로 갈수록 고르게 낮아진다 */
export const bed = (x: number): number => 110 - x;

export interface Plan {
  /** 물을 막는 곳: 자리와 막이의 높이 */
  dam: { x: number; h: number };
  /** 수로가 끝나고 수압관이 시작하는 곳 */
  tank: { x: number; y: number };
  plant: { x: number; y: number };
  /** 댐이 만든 낙차와 수로가 번 낙차 */
  byDam: number;
  byChannel: number;
}

/** 수로의 기울기(1 눈금에 내려가는 m). 강바닥(1)보다 훨씬 완만해서 그 차가 낙차가 된다 */
export const CHANNEL_SLOPE = 0.08;

export function plan(kind: Exclude<HeadKind, 'divert'>): Plan {
  const dx = kind === 'both' ? 30 : 20;
  const h = kind === 'channel' ? 4 : 30;
  const reach = kind === 'dam' ? 0 : kind === 'both' ? 36 : 56;
  const top = bed(dx) + h;
  const tank = { x: dx + reach, y: top - reach * CHANNEL_SLOPE };
  const px = tank.x + (kind === 'dam' ? 8 : 10);
  const plant = { x: px, y: bed(px) };
  const total = top - plant.y;
  return { dam: { x: dx, h }, tank, plant, byDam: h, byChannel: total - h };
}

/** 유역변경식: 높은 골짜기의 강을 막아 산 너머의 낮은 강으로 보낸다 */
export const DIVERT = { dam: { x: 16, base: 70, h: 20 }, tank: { x: 68, y: 86 }, plant: { x: 84, y: 16 } };
export const divertHead = (): number => DIVERT.dam.base + DIVERT.dam.h - DIVERT.plant.y;

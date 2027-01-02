/** 전기저장장치(KEC 511, 512)의 용량 경계와 거리 */

export type Cell = 'li' | 'lead' | 'flow';
/** 이 용량[kWh]을 **초과**하면 전지 종류의 규정이 붙는다 */
export const OVER: Record<Cell, number> = { li: 20, lead: 70, flow: 20 };
export const NAME: Record<Cell, string> = { li: '리튬계·나트륨계', lead: '납계·니켈계·바나듐계', flow: '흐름전지' };
export const applies = (cell: Cell, kwh: number) => kwh > OVER[cell];

/** 전용건물 이외의 장소(512.1.6): 랙 하나와 건물 전체의 용량[kWh] 위끝 */
export const RACK_MAX = 50;
export const BUILDING_MAX = 600;

/** 흐름전지 회로의 최소 절연저항[Ω] = 공칭전압[V] × 100 Ω/V (512.3.2) */
export const flowInsulation = (volt: number) => volt * 100;

export type Place = 'own' | 'annex';
/** 랙의 크기[m]. 그림의 보기다 */
export const RACK = { w: 0.8, d: 0.7, h: 1.8 } as const;

/** 그림의 이차전지실[m]: 규정의 최소 간격을 꼭 맞게 둔다. 전용건물은 벽에서 1 m, 그 밖은 옆·뒤 0.8 m, 앞 1 m, 랙 사이 1 m */
export function room(place: Place) {
  const side = place === 'own' ? 1 : 0.8;
  const back = side;
  const front = 1;
  /** 전용건물의 격실에는 랙 사이의 값이 없다. 같은 자리에서 견주려고 1 m 로 둔다 */
  const between = 1;
  return { side, back, front, between, width: 2 * side + 2 * RACK.w + between, depth: back + RACK.d + front };
}
/** 지상에 시설할 때 지표면에서 띄우는 높이[m] (512.1.5 다 (5)) */
export const PLINTH = { normal: 0.3, reclaimed: 0.6 } as const;

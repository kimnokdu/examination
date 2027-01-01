/** 저압 가공인입선(KEC 221.1.1의 1 마)과 저압 가공전선(KEC 222.7의 1)의 최저 높이[m] */
export const PLACES = ['road', 'rail', 'bridge', 'other'] as const;
export type Place = (typeof PLACES)[number];

/** relax: 조건을 갖추면 낮출 수 있는 값 */
export const DROP: Record<Place, { base: number; relax: number }> = {
  road: { base: 5, relax: 3 }, rail: { base: 6.5, relax: 6.5 }, bridge: { base: 3, relax: 3 }, other: { base: 4, relax: 2.5 },
};
export const LINE: Record<Place, { base: number; relax: number }> = {
  road: { base: 6, relax: 6 }, rail: { base: 6.5, relax: 6.5 }, bridge: { base: 3.5, relax: 3 }, other: { base: 5, relax: 4 },
};
export const height = (table: typeof DROP, place: Place, relax: boolean) => table[place][relax ? 'relax' : 'base'];

/** 높이를 재는 바닥이 지표에서 떠 있는 만큼[m]. 그림의 보기 치수다 */
export const BASE: Record<Place, number> = { road: 0, rail: 0.5, bridge: 4.5, other: 0 };
/** 그림에서 1 m 의 길이 */
export const S = 0.4;

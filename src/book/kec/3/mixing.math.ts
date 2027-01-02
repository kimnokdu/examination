/** 3-1: 변압기 중성점 접지저항(KEC 142.5)과 혼촉 때의 대지전위, 가공공동지선(322.1의 3) */

/** 지락 때 고압·특고압 전로를 자동으로 차단하는 장치. slow: 1초 초과 2초 이내, fast: 1초 이내 */
export type Trip = 'none' | 'slow' | 'fast';
/** 1선 지락전류로 나누는 값 [V] */
export const NUMERATOR: Record<Trip, number> = { none: 150, slow: 300, fast: 600 };

/** 중성점 접지저항의 한도 [Ω] */
export const maxResistance = (ig: number, trip: Trip) => NUMERATOR[trip] / ig;
/** 화면에 "이하"의 한도로 적는 값 [Ω]. 소수 첫째 자리에서 버려야 그 저항으로 셈한 전압이 한도를 넘지 않는다 */
export const shownMax = (ig: number, trip: Trip) => Math.floor(maxResistance(ig, trip) * 10 + 1e-9) / 10;
/** 혼촉 때 지락전류가 중성점 접지저항을 지나며 생기는 전압 [V] */
export const rise = (ig: number, r: number) => ig * r;
export const safe = (ig: number, r: number, trip: Trip) => rise(ig, r) <= NUMERATOR[trip] + 1e-9;

/** 같은 저항의 접지 n 곳을 나란히 이은 합성저항 [Ω]. 접지극끼리 서로 영향이 없다고 본 것이다 */
export const parallel = (each: number, n: number) => each / n;

/** 가공공동지선의 규정 거리와 값(KEC 322.1의 2, 3) */
export const COMMON = { lead: 200, pairDiameter: 400, sumDiameter: 1000, eachMax: 300 } as const;

/** 3-4: 지중전선로의 매설 깊이(KEC 334.1), 접근·교차의 간격(334.6), 수상전선로의 접속점 높이(335.3) */

export type Method = 'direct' | 'duct';
/** heavy: 차량 기타 중량물의 압력을 받을 우려가 있는 곳. 직접 매설식과 관로식의 값은 같다 */
export const buryDepth = (heavy: boolean) => (heavy ? 1.0 : 0.6);

export type Other = 'weakLow' | 'weakExtra' | 'fluid' | 'pipe';
/** 이 값 "이하"이면 내화성 격벽이나 관이 있어야 한다 [m] */
export const LIMIT: Record<Other, number> = { weakLow: 0.3, weakExtra: 0.6, fluid: 1.0, pipe: 0.3 };
export const needsGuard = (other: Other, dist: number) => dist <= LIMIT[other] + 1e-9;

export type Spot = 'land' | 'landRoad' | 'water';
/** 수상전선로와 가공전선로를 잇는 접속점의 최소 높이 [m]. land 는 도로 위 이외의 육상 */
export function joint(volt: 'low' | 'high', spot: Spot): number {
  if (spot === 'water') return volt === 'low' ? 4 : 5;
  return volt === 'low' && spot === 'land' ? 4 : 5;
}

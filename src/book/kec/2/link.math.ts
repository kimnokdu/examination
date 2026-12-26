/** 저압 이웃 연결 인입선의 조건(KEC 221.1.2) */
export const LIMIT = { distance: 100, road: 5 };

export function linkCheck(distance: number, road: number, indoor: boolean) {
  const checks = { distance: distance <= LIMIT.distance, road: road <= LIMIT.road, indoor: !indoor };
  return { ...checks, ok: checks.distance && checks.road && checks.indoor };
}

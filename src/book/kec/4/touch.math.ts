/** 레일 전위의 최대 허용 접촉전압(KEC 461.2, 표 461.2-1과 461.2-2). 시간 t [s], 전압 [V](교류는 실효값) */
export type Supply = 'ac' | 'dc';
export const LIMITS = {
  ac: { instant: 670, short: 65, lasting: 60, workshop: 25 },
  dc: { instant: 535, short: 150, lasting: 120, workshop: 60 },
} as const;

/** 작업장과 이와 유사한 장소는 시간에 따른 표 대신 하나의 값이다 */
export function limit(supply: Supply, t: number, workshop = false): number {
  const l = LIMITS[supply];
  if (workshop) return l.workshop;
  if (t <= 0.5) return l.instant;
  return t <= 300 ? l.short : l.lasting;
}

/** 탑의 높이와 밑·꼭대기 너비. 발밑은 y = FOOT */
export const TOWER = { h: 3.2, base: 0.74, top: 0.16 };
export const FOOT = -1.6;
/** 완금의 길이, 완금 끝에서 전선까지 내려온 길이, 탑의 자리(앞뒤), 탑 너머로 조금 더 그리는 길이 */
export const ARM = 1.05;
export const DROP = 0.56;
export const END = 2.1;
export const STUB = 0.55;
/** 세 상이 매달린 쪽과 완금의 높이(발밑에서) */
export const HUNG = [
  { name: 'a', side: 1, y: 2.7 },
  { name: 'b', side: -1, y: 2.1 },
  { name: 'c', side: 1, y: 1.5 },
] as const;
/** 탑 높이 y 에서 몸통 너비의 절반 */
export const half = (y: number) => (TOWER.base + ((TOWER.top - TOWER.base) * y) / TOWER.h) / 2;

export interface OverheadParams {
  /** 0 전체, 1 가공지선 제외, 2 a상 전선을 매단 곳 */
  mode: number;
}
const WHOLE = { az: 56, el: 16, dist: 12.4 };
/** 보기마다 보는 자리 */
export const VIEWS = [WHOLE, WHOLE, { az: 44, el: 8, dist: 4.6, target: [0.72, FOOT + HUNG[0].y - 0.27, END] as [number, number, number] }];

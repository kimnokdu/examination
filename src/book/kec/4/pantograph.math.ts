/** 전차선의 편위를 그리기 위한 셈. u 는 지지점 간격을 1 로 센 선로 방향의 자리 */

/** 표준 편위(KEC 431.8의 1): 궤도 중심선에서 좌우 [mm] */
export const STAGGER = 200;

/** 지지점마다 좌우를 바꾸는 지그재그. 짝수 지지점에서 +1, 홀수에서 −1 이고 그 사이는 곧게 간다 */
export function zigzag(u: number): number {
  const v = ((u % 2) + 2) % 2;
  return v < 1 ? 1 - 2 * v : 2 * v - 3;
}
/** 열차가 u 만큼 갔을 때 집전판에 전차선이 닿는 자리 [mm] */
export const contact = (u: number, staggered: boolean) => (staggered ? STAGGER * zigzag(u) : 0);

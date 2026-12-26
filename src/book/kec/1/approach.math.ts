/** KEC 112 접근상태. 가공전선이 다른 시설물의 위쪽이나 옆쪽에서 수평거리 d [m] 에 있다. H [m] 는 지지물의 지표상 높이 */
export type Side = 'above' | 'beside' | 'below';
export type Approach = 'second' | 'first' | 'none' | 'outside';

/** second: 제2차, first: 제1차, none: 접근상태의 거리 밖, outside: 아래쪽이라 정의에 들지 않는다 */
export function approach(d: number, H: number, side: Side): Approach {
  if (side === 'below') return 'outside';
  if (d < 3) return 'second';
  return d <= H ? 'first' : 'none';
}

/** 밑동을 축으로 쓰러지는 지지물 꼭대기가 높이 y [m] 에 왔을 때의 수평거리 [m] */
export const fallReach = (H: number, y: number) => Math.sqrt(Math.max(0, H * H - y * y));

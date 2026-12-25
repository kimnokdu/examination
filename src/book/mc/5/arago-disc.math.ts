/** 아라고의 원판에서 전류와 힘의 방향. 축은 y(위에서 볼 때 반시계가 +), 자석은 x축 위에 있다고 보고 셈한다 */
export type Vec = [number, number, number];
export const cross = ([ax, ay, az]: Vec, [bx, by, bz]: Vec): Vec => [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];

/** 말굽자석 틈의 자속: 위 다리가 N극이므로 아래로 */
export const FIELD: Vec = [0, -1, 0];
/** 자석에서 볼 때 그 밑(x = r) 원판의 속도. 자석의 각속도를 1로, slip 은 원판이 뒤처진 비율 */
export const seenVelocity = (r: number, slip: number): Vec => cross([0, -slip, 0], [r, 0, 0]);
/** 자석 밑의 맴돌이 전류 v × B. r 은 자석이 있는 반지름 */
export const current = (slip: number, r = 1): Vec => cross(seenVelocity(r, slip), FIELD);
/** 원판이 받는 힘 J × B */
export const force = (slip: number, r = 1): Vec => cross(current(slip, r), FIELD);
/** 힘 화살표의 길이. 뒤처짐에 비례한다 */
export const forceLength = (slip: number) => 1.15 * slip;

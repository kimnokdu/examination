/**
 * 전주와 두 집의 자리. x 는 길에서 집 쪽, y 는 위, z 는 길을 따라. 길이는 그림의 단위다.
 * 전선로는 z 방향으로 가고, 전주 P 에서 A 집으로 내려온 뒤 A 의 벽에서 B 집으로 갈라진다.
 */
export type P3 = [number, number, number];
export const POLES: readonly P3[] = [[-3, 0, -2.6], [-3, 0, 0]];
export const TOP = 2.9;
/** 가공전선로의 지지물 P 에서 인입선이 떠나는 점 */
export const FROM: P3 = [-3, 2.6, 0];
/** A 집 벽의 붙임점, A 의 인입구(벽 옆면을 따라 내려간 곳), B 의 붙임점과 인입구 */
export const ATTACH_A: P3 = [-0.95, 2, 0.45];
export const INLET_A: P3 = [-0.95, 0.9, 0.75];
export const ATTACH_B: P3 = [1.45, 1.8, 0.45];
export const INLET_B: P3 = [1.45, 0.9, 0.75];
/** 중간에 세우는 전주 */
export const MID: P3 = [0.25, 0, 0.6];
export const MID_TOP = 2.1;

export type Part = 'pole' | 'line' | 'drop' | 'side' | 'shared';

/** 각 부분의 꺾인 선. mid 면 갈라진 전선이 중간 전주를 거친다 */
export function wires(mid: boolean): Record<Exclude<Part, 'pole'>, P3[]> {
  const a: P3 = [-0.95, 2, 0.75];
  return {
    line: [[-3, TOP, -3.3], [-3, TOP, 1.3]],
    drop: [FROM, ATTACH_A],
    side: [ATTACH_A, a, INLET_A],
    shared: mid ? [ATTACH_A, [MID[0], MID_TOP, MID[2]], ATTACH_B, [1.45, 1.8, 0.75], INLET_B] : [ATTACH_A, ATTACH_B, [1.45, 1.8, 0.75], INLET_B],
  };
}

/** 갈라진 전선이 다른 수용장소에 이르기까지 지지물을 거치지 않으면 이웃 연결 인입선이다 */
export const isShared = (mid: boolean) => !wires(mid).shared.some(([x, , z]) => x === MID[0] && z === MID[2]);

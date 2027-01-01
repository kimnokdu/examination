/**
 * 강자성체 한 덩이의 자화를 모형으로 센다. 원자 자석을 가로 8, 세로 6, 두 겹으로 놓고 자구 넷으로 나눈다.
 * 각도는 외부 자계(+x)에서 잰 도(°). h 는 외부 자계의 세기(0~1, 눈금의 값에는 뜻이 없다).
 */
export const NX = 8;
export const NY = 6;
export const NZ = 2;
/** h 가 여기까지는 자벽이 옮겨 가고, 그 뒤로는 방향이 돈다 */
export const WALL = 0.6;
/** 자계에 가장 가까운 쉬운 방향 */
export const EASY = 30;

export interface Cell { i: number; j: number; k: number; /** 처음 방향 */ home: number; /** 자벽이 지나가는 차례. 처음부터 유리한 자구면 −1 */ order: number }

/** 처음 네 자구: 왼쪽 위(유리한 쪽), 오른쪽 위, 오른쪽 아래, 왼쪽 아래. 한 바퀴 돌아 서로 지운다 */
const home = (i: number, j: number) => (j >= NY / 2 ? (i < NX / 2 ? EASY : -60) : i < NX / 2 ? 120 : 210);

export const CELLS: Cell[] = (() => {
  const cells: Cell[] = [];
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) cells.push({ i, j, k, home: home(i, j), order: -1 });
  // 왼쪽 위 자구에서 가까운 것부터 넘어간다
  const far = (c: Cell) => Math.hypot(Math.max(0, c.i - (NX / 2 - 1)), Math.max(0, NY / 2 - c.j));
  cells.filter((c) => c.home !== EASY).sort((a, b) => far(a) - far(b) || a.j - b.j || a.i - b.i || a.k - b.k).forEach((c, n) => { c.order = n; });
  return cells;
})();
const MOVABLE = CELLS.filter((c) => c.order >= 0).length;

/** h 일 때 낱낱의 원자 자석의 방향(도)과 유리한 자구에 들었는지 */
export function state(h: number): { angle: number; won: boolean }[] {
  const moved = Math.round(Math.min(1, h / WALL) * MOVABLE);
  const turn = Math.max(0, (h - WALL) / (1 - WALL));
  return CELLS.map((c) => {
    const won = c.order < moved;
    return { angle: won ? EASY * (1 - turn) : c.home, won };
  });
}

/** 자화의 세기를 포화 값에 견준 비(자계 방향 성분의 평균) */
export function magnetization(h: number): number {
  const m = state(h).reduce((s, c) => s + Math.cos((c.angle * Math.PI) / 180), 0) / CELLS.length;
  return Math.abs(m) < 1e-9 ? 0 : m;
}

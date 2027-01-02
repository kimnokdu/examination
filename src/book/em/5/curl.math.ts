/** 회전, 스토크스의 정리, 벡터 포텐셜(5-5). 반지름이 1인 도선에 전류가 고르게 흐르고, 겉면의 자계를 1로 놓는다 */
import { minus } from '../../../visuals/common/geom';

/** 도선 속의 전류밀도(이 눈금에서) */
export const J = 2;
/** 자계의 크기: 안에서는 r, 밖에서는 1/r */
export const H = (r: number) => (r <= 1 ? r : 1 / r);
/** 자계의 x, y 성분. 전류는 화면 앞(+z)으로 흘러 자계는 시계 반대로 돈다 */
export function Hxy(x: number, y: number): [number, number] {
  const r = Math.hypot(x, y);
  const k = r <= 1 ? 1 : 1 / (r * r);
  return [-y * k, x * k];
}

/** 작은 부채꼴 고리: 두께의 절반과 벌어진 각(라디안) */
export const SECTOR = { h: 0.2, phi: 0.5 };
/** 가운데 반지름이 r 인 고리를 시계 반대로 한 바퀴 돈 값. 옆의 두 변은 자계와 직각이라 몫이 없다 */
export function sector(r: number) {
  const [r1, r2] = [r - SECTOR.h, r + SECTOR.h];
  const outer = H(r2) * r2 * SECTOR.phi;
  const inner = H(r1) * r1 * SECTOR.phi;
  const area = (SECTOR.phi * (r2 * r2 - r1 * r1)) / 2;
  return { r1, r2, outer, inner, sum: outer - inner, area, curl: (outer - inner) / area };
}
/** 화면에 적는 값. 두 호를 먼저 반올림하고 합과 몫은 적은 값으로 낸다 */
export function sectorReadout(r: number) {
  const s = sector(r);
  const [o, i] = [Math.round(s.outer * 1000), Math.round(s.inner * 1000)];
  const area = Math.round(s.area * 1000) / 1000;
  const sum = (o - i) / 1000;
  return { outer: (o / 1000).toFixed(3), inner: (i / 1000).toFixed(3), sum: minus((sum === 0 ? 0 : sum).toFixed(3)), area: area.toFixed(3), curl: minus((sum === 0 ? 0 : sum / area).toFixed(2)) };
}

/**
 * 고리를 도는 쪽을 알리는 세모의 세 점(화면 좌표, y 는 아래가 +). (x, y) 는 고리 중심 위쪽 호의 한 점이다.
 * 시계 반대로 한 바퀴 돌면 위의 바깥 호는 왼쪽으로, 아래의 안 호는 오른쪽으로 지난다. 첫 점이 촉 끝이다
 */
export function turnHead(x: number, y: number, side: 'outer' | 'inner'): [number, number][] {
  const d = side === 'outer' ? -1 : 1;
  return [[x + d * 5, y], [x - d * 4, y - 4.5], [x - d * 4, y + 4.5]];
}

/** 한 변이 1인 칸 4×4. 아래 왼쪽 모서리가 (x, y). 가운데 네 칸부터 붙여 간다 */
export const CELLS: readonly (readonly [number, number])[] = [
  [-1, -1], [0, -1], [0, 0], [-1, 0],
  [-1, -2], [0, -2], [1, -2], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-2, 1], [-2, 0], [-2, -1], [-2, -2],
];
/** 칸 하나를 돈 값 = 칸 안의 전류. 가운데 네 칸에는 원의 4분의 1 씩이 꼭 들어가고 나머지에는 없다 */
export const cellTurn = (i: number) => (i < 4 ? (J * Math.PI) / 4 : 0);

export interface Edge { from: [number, number]; to: [number, number] }
/** 칸의 네 변을 시계 반대로 */
export function edgesOf([x, y]: readonly [number, number]): Edge[] {
  const p: [number, number][] = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
  return p.map((from, i) => ({ from, to: p[(i + 1) % 4] }));
}
const key = (a: readonly number[], b: readonly number[]) => `${a[0]},${a[1]}>${b[0]},${b[1]}`;
/** 앞의 k 칸을 붙였을 때: 남는 테두리의 변과, 지워지는 변(두 칸이 거꾸로 지나는 변) */
export function merged(k: number) {
  const all = CELLS.slice(0, k).flatMap(edgesOf);
  const has = new Set(all.map((e) => key(e.from, e.to)));
  const shared = (e: Edge) => has.has(key(e.to, e.from));
  return { border: all.filter((e) => !shared(e)), inner: all.filter(shared) };
}
/** 변을 따라 H·dl 을 더한다 */
export function along({ from, to }: Edge, n = 400): number {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const [hx, hy] = Hxy(from[0] + u * dx, from[1] + u * dy);
    sum += (hx * dx + hy * dy) / n;
  }
  return sum;
}
/** 화면에 적는 값: 칸마다 반올림한 값을 더한 것 */
export const cellsReadout = (k: number) => {
  const each = CELLS.slice(0, k).map((_, i) => Math.round(cellTurn(i) * 100));
  return { sum: (each.reduce((a, b) => a + b, 0) / 100).toFixed(2), pairs: merged(k).inner.length / 2, border: merged(k).border.length };
};

/** 끝없이 긴 직선 전류의 벡터 포텐셜. μ0I/2π 를 1로, 축에서 R0 인 곳을 0으로 놓는다 */
export const R0 = 3;
export const wireA = (r: number) => Math.log(R0 / r);
export const wireB = (r: number) => 1 / r;
/** 반지름 1인 긴 솔레노이드. 속의 B 를 1로 놓는다. A 는 축을 감아 돈다 */
export const coilA = (r: number) => (r <= 1 ? r / 2 : 1 / (2 * r));

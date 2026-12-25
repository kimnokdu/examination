/** 암페어의 주회적분 법칙으로 구하는 자계. 좌표와 단위는 current.math 와 같다 */
import { add, loopPath, piece, sub, times, type Vec } from './current.math';

// ── 전류 하나와 닫힌 길. 전류는 원점에서 화면 앞으로 흐른다. 길은 [x, y] [m], 시계 반대쪽
export type Walk = 'circle' | 'crooked' | 'outside';
type P2 = [number, number];
const arc = (cx: number, r: number, n = 240): P2[] => Array.from({ length: n + 1 }, (_, i) => { const f = (i * 2 * Math.PI) / n; return [cx + r * Math.cos(f), r * Math.sin(f)]; });
/** 꺾인 길을 길이가 고르게 잘게 나눈다 */
function fine(corners: P2[], n = 240): P2[] {
  const at = [0];
  for (let i = 1; i < corners.length; i++) at.push(at[i - 1] + Math.hypot(corners[i][0] - corners[i - 1][0], corners[i][1] - corners[i - 1][1]));
  const total = at[at.length - 1];
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (total * i) / n;
    while (k < corners.length - 1 && at[k] < s) k++;
    const f = (s - at[k - 1]) / (at[k] - at[k - 1]);
    return [corners[k - 1][0] + f * (corners[k][0] - corners[k - 1][0]), corners[k - 1][1] + f * (corners[k][1] - corners[k - 1][1])];
  });
}
export const WALKS: Record<Walk, P2[]> = {
  circle: arc(0, 1.1),
  crooked: fine([[1.9, 0], [1.9, 1.15], [-0.9, 1.15], [-0.9, 0.5], [-1.7, 0.5], [-1.7, -1.1], [0.8, -1.1], [0.8, -0.6], [1.9, -0.6], [1.9, 0]]),
  outside: arc(1.8, 0.75),
};
/** 원점의 전류 I(화면 앞으로)가 [x, y] 에 만드는 자계 */
export const around = (I: number, [x, y]: P2): P2 => { const k = I / (2 * Math.PI * (x * x + y * y)); return [-y * k, x * k]; };
/** 길의 처음부터 각 점까지 H·dl 을 더한 값 */
export function sums(I: number, path: P2[]): number[] {
  const out = [0];
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1], path[i]];
    const h = around(I, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    out.push(out[i - 1] + h[0] * (b[0] - a[0]) + h[1] * (b[1] - a[1]));
  }
  return out;
}

// ── 도체 안팎. x 는 축에서의 거리를 도체의 반지름 a 로 나눈 값, 전류는 1
export type Body = 'solid' | 'hollow' | 'coax';
/** 속이 빈 도체의 안쪽 반지름, 동축 케이블 바깥 도체의 안팎 반지름 */
export const HOLE = 0.6;
export const SHELL = [2, 2.4] as const;
/** 반지름 x 인 길 안을 지나는 전류 */
export function through(body: Body, x: number): number {
  if (body === 'hollow') return x <= HOLE ? 0 : x < 1 ? (x * x - HOLE ** 2) / (1 - HOLE ** 2) : 1;
  if (x < 1) return x * x;
  if (body === 'solid' || x <= SHELL[0]) return 1;
  return x >= SHELL[1] ? 0 : 1 - (x * x - SHELL[0] ** 2) / (SHELL[1] ** 2 - SHELL[0] ** 2);
}
/** 겉면을 1 로 한 자계 */
export const profile = (body: Body, x: number) => (x === 0 ? 0 : through(body, x) / x);

// ── 코일
/** 솔레노이드: 축은 x, 자계가 +x 를 향하게 감았다. 고리마다의 가운데 자리 */
export const COIL = { r: 0.7, turns: 15, pitch: 0.3 };
export const LENGTH = COIL.turns * COIL.pitch;
export const crossings = Array.from({ length: COIL.turns }, (_, k) => -LENGTH / 2 + COIL.pitch * (k + 0.5));
/** 전류가 흐르는 차례로 적은 코일의 길 */
export const coilPath: Vec[] = Array.from({ length: COIL.turns * 28 + 1 }, (_, i) => {
  const f = (i / 28) * 2 * Math.PI;
  return [LENGTH / 2 - (COIL.pitch * i) / 28, -COIL.r * Math.cos(f), -COIL.r * Math.sin(f)];
});
const segments = crossings.flatMap((x) => {
  // loopPath 는 축이 y 다. (x, y, z) → (y, z, x) 로 돌리면 축이 x 가 된다
  const ring = loopPath(COIL.r, 24).map(([a, b, c]): Vec => [b + x, c, a]);
  return ring.slice(1).map((p, i) => ({ dl: sub(p, ring[i]), at: times(add(p, ring[i]), 0.5) }));
});
/** 1 A 가 흐르는 이 코일의 실제 자계 */
export function coilField(p: Vec): Vec {
  let sum: Vec = [0, 0, 0];
  for (const s of segments) sum = add(sum, piece(1, s.dl, s.at, p));
  return sum;
}
/** 토로이드: 축은 y. 가운데 원의 반지름 R, 감은 통의 반지름 b, N 번. 자계는 위에서 볼 때 시계 반대쪽 */
export const TORUS = { R: 1.55, b: 0.55, N: 24 };
export const torusPath: Vec[] = Array.from({ length: TORUS.N * 24 }, (_, i) => {
  const f = (i / (TORUS.N * 24)) * 2 * Math.PI;
  const a = TORUS.N * f;
  const r = TORUS.R + TORUS.b * Math.cos(a);
  return [r * Math.cos(f), -TORUS.b * Math.sin(a), -r * Math.sin(f)];
});
/** 반지름 r 인 길 안을 지나는 전류를 I 로 나눈 값: 올라오는 도선과 내려가는 도선의 수 */
export const wires = (r: number) => ({ up: r > TORUS.R - TORUS.b ? TORUS.N : 0, down: r > TORUS.R + TORUS.b ? TORUS.N : 0 });
/** 자계를 I 로 나눈 값 */
export const torusField = (r: number) => (wires(r).up - wires(r).down) / (2 * Math.PI * r);

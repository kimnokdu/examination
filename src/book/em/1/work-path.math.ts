/**
 * +1 nC 곁에서 +1 C 을 B 에서 A 까지 옮기는 세 길과 그 일. 끝까지 옮긴 일이 곧 V_AB 다. 그림과 시험이 같은 셈을 본다.
 * Q 가 원점이고 자리는 m(x 오른쪽, y 위), 힘은 N, 일은 J 이다.
 */
export type Pt = readonly [x: number, y: number];

/** 9×10⁹ × 1 nC */
const K = 9;
const [R_A, R_B, TURN] = [1, 3, Math.PI / 3];
const polar = (r: number, a: number): Pt => [r * Math.cos(a), r * Math.sin(a)];
export const A = polar(R_A, TURN);
export const B = polar(R_B, 0);

/** +1 C 이 받는 힘. 크기가 그 자리의 전계와 같다 */
export function force([x, y]: Pt): Pt {
  const r3 = Math.hypot(x, y) ** 3;
  return [(K * x) / r3, (K * y) / r3];
}

export type Route = 'bent' | 'straight' | 'far' | 'loop';
/** 잘게 나눈 길. s 와 w 는 처음부터 그 점까지 움직인 거리와 들인 일 */
export interface Way { pts: Pt[]; s: number[]; w: number[] }

const line = (n: number, f: (u: number) => Pt) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** Q 를 반대쪽으로 도는 길의 반지름. 200° 를 돌았을 때 0.75 m 로 가장 가깝고, 260° 까지 1 m 로 물러난 뒤 300° 의 A 까지 돈다 */
const spiral = (deg: number) => (deg < 200 ? 0.75 + 2.25 * (1 - deg / 200) ** 3.8 : 0.875 - 0.125 * Math.cos(Math.PI * Math.min(1, (deg - 200) / 60)));

const bent = [...line(300, (u) => polar(R_B + (R_A - R_B) * u, 0)), ...line(120, (u) => polar(R_A, TURN * u)).slice(1)];
const straight = line(300, (u) => [B[0] + (A[0] - B[0]) * u, B[1] + (A[1] - B[1]) * u]);
const far = line(600, (u) => polar(spiral(300 * u), (-300 * u * Math.PI) / 180));

/** 조각마다 힘을 거슬러 한 일 −F·dl 을 더해 간다 */
function measure(pts: Pt[]): Way {
  const [s, w] = [[0], [0]];
  for (let i = 1; i < pts.length; i++) {
    const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
    const [fx, fy] = force([(x0 + x1) / 2, (y0 + y1) / 2]);
    s.push(s[i - 1] + Math.hypot(x1 - x0, y1 - y0));
    w.push(w[i - 1] - (fx * (x1 - x0) + fy * (y1 - y0)));
  }
  return { pts, s, w };
}
export const WAYS: Record<Route, Way> = {
  bent: measure(bent), straight: measure(straight), far: measure(far),
  /** 꺾은 길로 갔다가 곧은 길로 돌아온다 */
  loop: measure([...bent, ...[...straight].reverse().slice(1)]),
};

/** 길 전체를 1 로 보고 u 만큼 갔을 때의 자리, 움직인 거리, 들인 일 */
export function along({ pts, s, w }: Way, u: number): { at: Pt; s: number; w: number } {
  const goal = Math.min(1, Math.max(0, u)) * s[s.length - 1];
  const i = Math.max(1, s.findIndex((v) => v >= goal - 1e-12));
  const k = (goal - s[i - 1]) / (s[i] - s[i - 1]);
  const mix = (a: number, b: number) => a + (b - a) * k;
  return { at: [mix(pts[i - 1][0], pts[i][0]), mix(pts[i - 1][1], pts[i][1])], s: goal, w: mix(w[i - 1], w[i]) };
}

/** 계단 한 칸: 각 a0 에서 반지름을 r0 에서 r1 로 바꾼 뒤(일을 한다) 각을 a1 까지 돈다(일이 없다). u 는 이 칸이 시작하는 자리 */
export interface Stair { r0: number; a0: number; r1: number; a1: number; u: number }
/** 길의 from 에서 to 까지를 n 칸의 계단으로 바꾼다 */
export function stairs(way: Way, n: number, from = 0, to = 1): Stair[] {
  const u = (i: number) => from + ((to - from) * i) / n;
  const corner = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = along(way, u(i)).at; return { r: Math.hypot(x, y), a: Math.atan2(y, x) }; });
  for (let i = 1; i <= n; i++) corner[i].a -= Math.round((corner[i].a - corner[i - 1].a) / (2 * Math.PI)) * 2 * Math.PI; // 한 바퀴를 넘어도 이어지게
  return corner.slice(1).map((c, i) => ({ r0: corner[i].r, a0: corner[i].a, r1: c.r, a1: c.a, u: u(i) }));
}

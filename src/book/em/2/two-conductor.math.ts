/**
 * 도체 둘의 전위계수와 용량계수. 길이는 m, 전위계수는 4πε0 를 곱한 값(1/m)으로 셈한다.
 * 진짜 값은 전위계수 = 9×10⁹ × 여기 값 [1/F], 용량계수 = 여기 값 ÷ 9×10⁹ [F].
 */
export const K = 9e9;
export type Matrix = [[number, number], [number, number]];
export const invert = ([[a, b], [c, d]]: Matrix): Matrix => { const D = a * d - b * c; return [[d / D, -b / D], [-c / D, a / D]]; };

/** x 축 위의 점전하. q 는 K 를 뺀 값(V·m) */
export interface Point { q: number; x: number; inside: 0 | 1 }
export interface Pair { a: number; b: number; d: number }
export const centers = ({ d }: Pair): [number, number] => [-d / 2, d / 2];

/** 구 k 를 1 V, 다른 구를 0 V 로 두는 영상전하들. 두 구를 번갈아 영상을 만들어 아주 작아질 때까지 더한다 */
export function basis(p: Pair, k: 0 | 1): Point[] {
  const R = [p.a, p.b], c = centers(p);
  const out: Point[] = [{ q: R[k], x: c[k], inside: k }];
  let last = out[0];
  for (let i = 0; i < 200 && Math.abs(last.q) > 1e-9; i++) {
    const o = (1 - last.inside) as 0 | 1;
    const from = last.x - c[o];
    last = { q: (-last.q * R[o]) / Math.abs(from), x: c[o] + (R[o] * R[o]) / from, inside: o };
    out.push(last);
  }
  return out;
}
/** 용량계수와 유도계수(K 를 곱한 값, m) */
export function capacityMatrix(p: Pair): Matrix {
  const col = ([0, 1] as const).map((k) => { const s = [0, 0]; for (const c of basis(p, k)) s[c.inside] += c.q; return s; });
  return [[col[0][0], col[1][0]], [col[0][1], col[1][1]]];
}
/** 전위계수(K 로 나눈 값, 1/m) */
export const potentialMatrix = (p: Pair): Matrix => invert(capacityMatrix(p));
/** 멀리 떨어진 두 구의 어림 */
export const farPotentialMatrix = ({ a, b, d }: Pair): Matrix => [[1 / a, 1 / d], [1 / d, 1 / b]];
/** 안구(반지름 a)가 1번, 안쪽 반지름 b·바깥 반지름 c 인 구껍질이 2번인 전위계수(1/m) */
export const nestedPotentialMatrix = (a: number, b: number, c: number): Matrix => [[1 / a - 1 / b + 1 / c, 1 / c], [1 / c, 1 / c]];

/** 전하(nC)를 준 두 구의 전위(V)와 영상전하들 */
export function solve(p: Pair, q1: number, q2: number): { v: [number, number]; points: Point[] } {
  const P = potentialMatrix(p);
  const v: [number, number] = [9 * (P[0][0] * q1 + P[0][1] * q2), 9 * (P[1][0] * q1 + P[1][1] * q2)];
  const points = ([0, 1] as const).flatMap((k) => basis(p, k).map((c) => ({ ...c, q: c.q * v[k] })));
  return { v, points };
}
/** (x, h) 의 전계 [V/m]. h 는 축에서 잰 거리 */
export function field(points: readonly Point[], x: number, h: number): [number, number] {
  let ex = 0, eh = 0;
  for (const c of points) { const r = Math.hypot(x - c.x, h); ex += (c.q * (x - c.x)) / r ** 3; eh += (c.q * h) / r ** 3; }
  return [ex, eh];
}
/** 구 i 의 겉면에서 +x 축과 th 를 이루는 자리의 바깥쪽 전계. ε0 를 곱하면 그 자리의 면전하밀도다 */
export function surfaceField(p: Pair, points: readonly Point[], i: 0 | 1, th: number): number {
  const R = [p.a, p.b][i] * (1 + 1e-9), c = centers(p)[i];
  const [ex, eh] = field(points, c + R * Math.cos(th), R * Math.sin(th));
  return ex * Math.cos(th) + eh * Math.sin(th);
}

export type Spot = [number, number];
/** 한 구의 겉면에서 나가거나 들어오는 전속을 같은 몫으로 나누어 선을 시작한다. unit 은 선 하나의 몫(V·m) */
export function starts(p: Pair, points: readonly Point[], i: 0 | 1, sign: 1 | -1, unit: number): number[] {
  const R = [p.a, p.b][i], m = 360;
  const acc = [0];
  for (let k = 0; k < m; k++) {
    const th = ((k + 0.5) / m) * Math.PI;
    acc.push(acc[k] + Math.max(0, sign * surfaceField(p, points, i, th)) * R * R * Math.sin(th) * (Math.PI / m) / 2);
  }
  const n = Math.round(acc[m] / unit);
  let k = 0;
  return Array.from({ length: n }, (_, j) => {
    const want = (acc[m] * (j + 0.5)) / n;
    while (acc[k + 1] < want) k++;
    return ((k + (want - acc[k]) / (acc[k + 1] - acc[k])) / m) * Math.PI;
  });
}
/** 단면의 위쪽 절반에 그릴 전기력선. 모두 전계의 방향 차례로 적는다. 한 선은 한 번만 그린다 */
export function lines(p: Pair, points: readonly Point[], unit: number, bound = 2.2): Spot[][] {
  const R = [p.a, p.b], c = centers(p);
  const out: Spot[][] = [];
  for (const i of [0, 1] as const) for (const sign of [1, -1] as const) for (const th of starts(p, points, i, sign, unit)) {
    let x = c[i] + R[i] * 1.001 * Math.cos(th), h = R[i] * 1.001 * Math.sin(th);
    const pts: Spot[] = [[x, h]];
    let hit = false;
    for (let s = 0; s < 500; s++) {
      const dir = (px: number, ph: number): Spot => { const [ex, eh] = field(points, px, ph); const e = Math.hypot(ex, eh) || 1; return [(sign * ex) / e, (sign * eh) / e]; };
      const step = 0.015;
      const [u, v] = dir(x, h);
      const [u2, v2] = dir(x + (u * step) / 2, h + (v * step) / 2);
      x += u2 * step; h += v2 * step;
      pts.push([x, h]);
      if ([0, 1].some((j) => Math.hypot(x - c[j], h) < R[j])) { hit = true; break; }
      if (Math.hypot(x, h) > bound) break;
    }
    // 도체에서 도체로 가는 선은 나가는 쪽(+)에서 이미 그렸다
    if (sign < 0 && hit) continue;
    out.push(sign > 0 ? pts : pts.reverse());
  }
  return out;
}

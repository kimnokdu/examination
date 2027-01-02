/**
 * 지면 앞뒤로 긴 자석의 단면. 가로 반폭 A, 세로 반높이 B 이고 +y 로 고르게 자화되었다. J/μ0 = 1 로 둔다.
 * 윗면에 +, 아랫면에 − 의 자극이 고르게 있다고 보면 H 가 식 하나로 나온다. B/μ0 = H + J/μ0(속에서만).
 */
export const A = 0.5;
export const B = 1.2;
/** 선 하나가 나타내는 다발 */
export const UNIT = (2 * A) / 16;
export type Kind = 'B' | 'H';
export type Spot = [number, number];

export const inside = (x: number, y: number) => Math.abs(x) < A && Math.abs(y) < B;

/** 한 면(높이 at)의 자극이 만드는 H */
function face(x: number, y: number, at: number): Spot {
  const Y = y - at;
  return [
    Math.log(((x + A) ** 2 + Y * Y) / ((x - A) ** 2 + Y * Y)) / (4 * Math.PI),
    (Math.atan((x + A) / Y) - Math.atan((x - A) / Y)) / (2 * Math.PI),
  ];
}
export function field(kind: Kind, x: number, y: number): Spot {
  const [nx, ny] = face(x, y, B);
  const [sx, sy] = face(x, y, -B);
  return [nx - sx, ny - sy + (kind === 'B' && inside(x, y) ? 1 : 0)];
}

/** 위쪽 절반: start 에서 전계를 따라가 y = 0 으로 돌아오거나 멀리 가면 멈춘다 */
function half(kind: Kind, start: Spot): Spot[] {
  const step = 0.02;
  const pts: Spot[] = [start];
  let [x, y] = start;
  for (let i = 0; i < 1500; i++) {
    const unit = (px: number, py: number): Spot => {
      const [fx, fy] = field(kind, px, py);
      const f = Math.hypot(fx, fy) || 1;
      return [fx / f, fy / f];
    };
    const [a, b] = unit(x, y);
    const [c, d] = unit(x + (a * step) / 2, y + (b * step) / 2);
    const [px, py] = [x, y];
    x += c * step;
    y += d * step;
    if (y <= 0) {
      pts.push([px + (x - px) * (py / (py - y)), 0]);
      break;
    }
    pts.push([x, y]);
    if (Math.hypot(x, y) > 6) break;
  }
  return pts;
}

/** 0~A 를 f 의 적분이 같은 n 몫으로 나눈 가운데 자리들 */
function shares(f: (x: number) => number, n: number): number[] {
  const m = 2000;
  const acc = [0];
  for (let i = 0; i < m; i++) acc.push(acc[i] + f(((i + 0.5) / m) * A) * (A / m));
  let k = 0;
  return Array.from({ length: n }, (_, i) => {
    const want = (acc[m] * (i + 0.5)) / n;
    while (acc[k + 1] < want) k++;
    return ((k + (want - acc[k]) / (acc[k + 1] - acc[k])) / m) * A;
  });
}
const total = (f: (x: number) => number) => {
  let s = 0;
  for (let i = 0; i < 2000; i++) s += f(((i + 0.5) / 2000) * A) * (A / 2000);
  return s;
};

const EPS = 0.004;
const flipY = ([x, y]: Spot): Spot => [x, -y];
const flipX = ([x, y]: Spot): Spot => [-x, y];

/** 자력선(B 는 자속선). 점의 차례가 선의 방향이다 */
export function lines(kind: Kind): Spot[][] {
  const out: Spot[][] = [];
  if (kind === 'B') {
    // 가운데를 지나는 자속을 UNIT 마다 한 선으로 나눈다
    const through = (x: number) => field('B', x, 0)[1];
    const n = Math.round(total(through) / UNIT);
    for (const x0 of shares(through, n)) {
      // 위 절반(속에서 위로, 밖에서 아래로) 뒤에 거울에 비춘 아래 절반을 잇는다
      const up = half('B', [x0, 0]);
      const lower = up.map(flipY).reverse();
      if (up[up.length - 1][1] === 0) out.push([...up, ...lower.slice(1)]);
      else out.push(up, lower);
    }
  } else {
    const above = (x: number) => field('H', x, B + EPS)[1];
    const below = (x: number) => -field('H', x, B - EPS)[1];
    // 윗면의 자극에서 나오는 16가닥을 위로 나가는 몫과 속으로 가는 몫으로 나눈다
    const up = Math.round(total(above) / UNIT);
    for (const [f, n, y0] of [[above, up, B + EPS], [below, 8 - up, B - EPS]] as const) {
      for (const x0 of shares(f, n)) {
        const pts = half('H', [x0, y0]);
        const lower = pts.map(flipY).reverse();
        if (pts[pts.length - 1][1] === 0) out.push([...pts, ...lower.slice(1)]);
        else out.push(pts, lower);
      }
    }
  }
  return [...out, ...out.map((l) => l.map(flipX))];
}

export interface Crossing { at: Spot; out: boolean }
/** 중심 (0, yc), 반지름 r 인 원을 선들이 지나는 곳 */
export function crossings(list: readonly Spot[][], yc: number, r: number): Crossing[] {
  const found: Crossing[] = [];
  for (const l of list) {
    for (let i = 1; i < l.length; i++) {
      const d0 = Math.hypot(l[i - 1][0], l[i - 1][1] - yc) - r;
      const d1 = Math.hypot(l[i][0], l[i][1] - yc) - r;
      if (d0 < 0 === d1 < 0) continue;
      const t = d0 / (d0 - d1);
      found.push({ at: [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * t, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * t], out: d0 < 0 });
    }
  }
  return found;
}

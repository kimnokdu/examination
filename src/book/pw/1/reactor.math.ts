export const population = (k: number, generation: number) => 100 * k ** generation;
export const remaining = (halves: number) => 100 * 0.5 ** halves;
export const fuelEnd = (recycle: boolean) => (recycle ? ['재처리', '회수 물질', '폐기물 처분'] : ['직접 처분']);
export type Point = [number, number, number];
/** 증기발생기의 가운데와 안쪽 U자 관. 1차수는 관 속으로 x 방향의 두 다리를 오르내린다 */
export const SG = { x: -0.36, r: 0.42, leg: 0.16, z: 0.16, tube: 0.075, top: 0.3, bottom: -0.56 };
/** 가압기는 원자로에서 나온 뜨거운 관에 이어진다 */
export const PRESSURIZER = { x: -1.1, y: 1.0, r: 0.15, h: 0.5 };
export function circuits(pwr: boolean): Point[][] {
  const x = pwr ? SG.x : -1.85;
  const top = pwr ? 0.58 : 0.53;
  const steam: Point[] = [
    [x, top, 0],
    [x, 1.18, 0],
    [0.82, 1.18, 0],
    [0.82, 0.46, 0],
    [1.52, 0.46, 0],
    [1.52, -0.79, 0],
  ];
  const feed: Point[] = pwr
    ? [
        [1.52, -0.79, 0],
        [1.52, -1.32, 0],
        [0.36, -1.32, 0],
        [0.36, -0.44, 0],
        [x, -0.44, 0],
        [x, top, 0],
      ]
    : [
        [1.52, -0.79, 0],
        [1.52, -1.32, 0],
        [x, -1.32, 0],
        [x, -0.56, 0],
        [x, top, 0],
      ];
  const [hot, cold] = [SG.x - SG.leg, SG.x + SG.leg];
  const primary = (z: number): Point[] => [
    [-1.85, -0.5, 0],
    [-1.85, 0.5, 0],
    [PRESSURIZER.x, 0.5, 0],
    [PRESSURIZER.x, -0.98, 0],
    [hot, -0.98, 0],
    [hot, -0.72, 0],
    [hot, SG.bottom, z],
    [hot, SG.top, z],
    [cold, SG.top, z],
    [cold, SG.bottom, z],
    [cold, -0.72, 0],
    [cold, -1.2, 0],
    [-1.85, -1.2, 0],
    [-1.85, -0.5, 0],
  ];
  return pwr ? [steam, feed, primary(SG.z), primary(-SG.z)] : [steam, feed];
}

/**
 * 한 세대. 핵 다섯 개가 갈라져 중성자 열두 개가 나온다(하나에 평균 2.4개).
 * 새는 수는 그대로 두고 흡수되는 수를 바꾸면 다시 핵을 가르는 수, 곧 k 가 바뀐다.
 */
export const BIRTHS = [2, 3, 2, 3, 2];
export const CORE = { x0: 10, x1: 350, y0: 22, y1: 148 };
export type Fate = '분열' | '흡수' | '누설';
/** 먼저 핵을 가르는 차례. 맨 위와 맨 아래 중성자는 노심 밖으로 샌다 */
const FIRST = [3, 8, 5, 10, 1, 6];
const row = (i: number, n: number): number => 85 + (i - (n - 1) / 2) * (110 / n);
export const nuclei = BIRTHS.map((_, i): [number, number] => [48, row(i, BIRTHS.length)]);
export const targets = FIRST.map((_, i): [number, number] => [312, row(i, FIRST.length)]);
export function neutrons(k: number): { fate: Fate; path: [number, number][]; from: number; target?: number }[] {
  const splits = FIRST.slice(0, Math.round(k * BIRTHS.length));
  const lanes = [...FIRST].sort((a, b) => a - b);
  return BIRTHS.flatMap((n, from) => Array.from({ length: n }, () => from)).map((from, i) => {
    const lane = 85 + (i - 5.5) * 10.6;
    const bend: [number, number] = [118, lane];
    if (i === 0 || i === 11) return { fate: '누설', from, path: [nuclei[from], bend, [205, i ? CORE.y1 + 9 : CORE.y0 - 9]] };
    if (!splits.includes(i)) return { fate: '흡수', from, path: [nuclei[from], bend, [200, lane]] };
    const target = lanes.indexOf(i);
    return { fate: '분열', from, target, path: [nuclei[from], bend, [244, lane], targets[target]] };
  });
}
export const pathLength = (path: readonly [number, number][]): number =>
  path.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
/** 길을 따라 s 만큼 간 자리. 끝에 닿으면 거기 머문다 */
export function along(path: readonly [number, number][], s: number): [number, number] {
  let left = Math.max(0, s);
  for (let i = 1; i < path.length; i++) {
    const [[ax, ay], [bx, by]] = [path[i - 1], path[i]];
    const d = Math.hypot(bx - ax, by - ay);
    if (left <= d) return [ax + ((bx - ax) * left) / d, ay + ((by - ay) * left) / d];
    left -= d;
  }
  return path[path.length - 1];
}
/** 한 세대 안의 때: 이만큼 지나면 핵이 갈라지고, 이때까지 모든 중성자가 제 끝에 닿는다 */
export const SPLIT = 0.15;
export const ARRIVE = 0.75;
const LONGEST = Math.max(...neutrons(1.2).map((n) => pathLength(n.path)));
/** 세대의 때 u(0~1)에 중성자가 간 거리. 모두 같은 빠르기다 */
export const travelled = (u: number): number => (LONGEST * (u - SPLIT)) / (ARRIVE - SPLIT);
/** 시계의 때 q(0~1)에서 몇째 세대의 어느 때인가. 다음 핵이 갈라져야 다음 세대의 막대가 선다 */
export function moment(q: number): { generation: number; u: number; bars: number } {
  const at = Math.min(4.9999, q * 5);
  const generation = Math.floor(at);
  const u = at - generation;
  return { generation, u, bars: generation + (u >= ARRIVE + 0.08 ? 2 : 1) };
}

/** 중앙의 제어봉 안내관을 둘러싼 연료봉 단면. */
export const lattice = Array.from({ length: 9 }, (_, i) => ({
  x: 56 + 64 * (i % 3),
  y: 48 + 64 * Math.floor(i / 3),
  guide: i === 4,
}));

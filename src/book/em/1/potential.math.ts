/**
 * x 축 위에 놓인 점전하들의 전위와 등전위면. 언덕 그림과 등전위면 그림, 시험이 같은 셈을 본다.
 * 전하는 nC, 자리는 m, 전위는 V. x 축을 도는 대칭이므로 자리는 (x, 축에서의 거리 p) 로 적는다.
 */
export interface Source { q: number; x: number }
export type Spot = [x: number, p: number];

/** 9×10⁹ × 1 nC */
export const K = 9;
/** 두 전하는 가운데에서 1.8 m 씩 떨어져 있다 */
export const GAP = 1.8;
export const LAYOUTS = {
  one: [{ q: 1, x: 0 }],
  opposite: [{ q: 1, x: -GAP }, { q: -1, x: GAP }],
  same: [{ q: 1, x: -GAP }, { q: 1, x: GAP }],
} as const satisfies Record<string, readonly Source[]>;
export type Layout = keyof typeof LAYOUTS;

/** 전위는 방향이 없으므로 그대로 더한다 */
export const potential = (list: readonly Source[], x: number, p: number) => list.reduce((v, s) => v + (K * s.q) / Math.hypot(x - s.x, p), 0);
/** 전계는 성분끼리 더한다 */
export function field(list: readonly Source[], x: number, p: number): Spot {
  let [ex, ep] = [0, 0];
  for (const s of list) { const k = (K * s.q) / Math.hypot(x - s.x, p) ** 3; ex += k * (x - s.x); ep += k * p; }
  return [ex, ep];
}

/**
 * i 번째 전하에서 각 a 로 뻗은 선. 바깥쪽이 0, 상대 전하 쪽이 π 다. 그 전하가 맡은 반쪽(x 의 부호가 같은 쪽)과
 * 가운데에서 bound 안까지만 간다. 이 안에서는 전하에서 멀어질수록 전위의 크기가 줄기만 하므로 전위가 정해지면 자리도 하나다.
 */
function ray(list: readonly Source[], i: number, a: number, bound: number) {
  const { q, x } = list[i];
  const out = x < 0 ? -1 : 1;
  const [dx, dp] = [out * Math.cos(a), Math.sin(a)];
  const to = (s: number): Spot => [x + s * dx, s * dp];
  let reach = -x * dx + Math.sqrt((x * dx) ** 2 - x * x + bound * bound);
  if (list.length > 1 && dx * x < 0) reach = Math.min(reach, -x / dx);
  /** 전위가 level 인 곳까지의 거리. 이 선이 끝날 때까지 나오지 않으면 null */
  const hit = (level: number): number | null => {
    const above = (s: number) => Math.sign(q) * (potential(list, ...to(s)) - level);
    if (above(reach) > 1e-9) return null;
    let [lo, hi] = [0, reach];
    for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (above(mid) > 0) lo = mid; else hi = mid; }
    return hi;
  };
  return { to, reach, hit };
}

/** 등전위면을 x 축을 품은 반평면으로 자른 선 가운데 i 번째 전하가 맡은 반쪽. 바깥쪽에서 상대 전하 쪽으로 늘어놓는다 */
function half(list: readonly Source[], i: number, level: number, bound: number, n: number): Spot[] {
  const spot = (a: number) => { const r = ray(list, i, a, bound); const s = r.hit(level); return s === null ? null : r.to(s); };
  const out: Spot[] = [];
  let prev = spot(0);
  if (prev) out.push(prev);
  for (let k = 1; k <= n; k++) {
    const next = spot((Math.PI * k) / n);
    if (!prev !== !next) {
      // 여기서 면이 끝난다(bound 나 한가운데 평면에 닿는다). 닿는 자리를 끝점으로 넣는다
      let [yes, no] = prev ? [k - 1, k] : [k, k - 1];
      for (let j = 0; j < 40; j++) { const mid = (yes + no) / 2; if (spot((Math.PI * mid) / n)) yes = mid; else no = mid; }
      out.push(spot((Math.PI * yes) / n)!);
    }
    if (next) out.push(next);
    prev = next;
  }
  return out;
}

/** 전위가 level 인 면을 반평면(p ≥ 0)으로 자른 선. 면이 둘로 나뉘면 선도 둘이다. 가운데에서 bound 안만 그린다 */
export function outline(list: readonly Source[], level: number, bound: number, n = 120): Spot[][] {
  // 부호가 다른 두 전하의 0 V 면은 한가운데 평면이라 두 전하가 함께 갖는다. 한 번만 센다
  const own = list.flatMap((s, i) => (s.q * level > 0 || (level === 0 && s.q > 0 && list.length > 1) ? [half(list, i, level, bound, n)] : [])).filter((l) => l.length > 1);
  const joined = own.length === 2 && own.every((l) => Math.abs(l[l.length - 1][0]) < 1e-6 && l[l.length - 1][1] > 1e-6);
  return joined ? [[...own[0], ...own[1].reverse().slice(1)]] : own;
}

/** 전하들이 놓인 평면에서 전위가 level 인 선. 닫힌 선이면 처음 점을 되풀이하지 않는다 */
export function contour(list: readonly Source[], level: number, bound: number, n?: number): { points: Spot[]; closed: boolean }[] {
  return outline(list, level, bound, n).map((l) => {
    const onAxis = (s: Spot) => Math.abs(s[1]) < 1e-6;
    const [first, last] = [onAxis(l[0]), onAxis(l[l.length - 1])];
    const back = l.map(([x, p]): Spot => [x, -p]).reverse(); // 축의 반대쪽
    if (first && last) return { points: [...l, ...back.slice(1, -1)], closed: true };
    return { points: last ? [...l, ...back.slice(1)] : [...back, ...l.slice(first ? 1 : 0)], closed: false };
  });
}

/**
 * i 번째 전하 둘레의 평면을 부챗살로 나눈 점들: 살마다 |전위| 가 cut 인 자리에서 시작해 맡은 구역의 끝까지 rings 칸.
 * 모든 살을 이으면 전하 둘레에 구멍이 난 판이 되고, 이웃한 전하의 판과 한가운데에서 틈 없이 맞닿는다.
 */
export function fan(list: readonly Source[], i: number, cut: number, bound: number, spokes: number, rings: number): Spot[][] {
  const { q, x } = list[i];
  // 한가운데 선이 가장자리와 만나는 모서리에 살이 하나 놓이게 각을 나눈다
  const corner = list.length > 1 ? Math.atan2(bound, -Math.abs(x)) : Math.PI / 2;
  const angles = Array.from({ length: 2 * spokes }, (_, k) => (k <= spokes ? (k / spokes) * corner : corner + ((k - spokes) / spokes) * (Math.PI - corner)));
  const upper = angles.map((a) => {
    const r = ray(list, i, a, bound);
    const s0 = r.hit(Math.sign(q) * cut)!;
    return Array.from({ length: rings + 1 }, (_, k) => r.to(s0 * (r.reach / s0) ** (k / rings)));
  });
  const end = ray(list, i, Math.PI, bound);
  const s0 = end.hit(Math.sign(q) * cut)!;
  const inner = Array.from({ length: rings + 1 }, (_, k) => end.to(s0 * (end.reach / s0) ** (k / rings)));
  const lower = upper.slice(1).reverse().map((spoke) => spoke.map(([sx, p]): Spot => [sx, -p]));
  return [...upper, inner, ...lower];
}

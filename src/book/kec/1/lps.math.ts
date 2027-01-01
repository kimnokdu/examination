/**
 * 피뢰시스템의 셈.
 * 회전구체 반지름과 메시 치수는 KEC 본문에 없고 KS C IEC 62305-3 표 2 의 값이다(KEC 152.1 이 따르라고 한 표).
 */
export type Level = 1 | 2 | 3 | 4;
export const LEVEL_NAME: Record<Level, string> = { 1: 'Ⅰ', 2: 'Ⅱ', 3: 'Ⅲ', 4: 'Ⅳ' };
export const SPHERE: Record<Level, number> = { 1: 20, 2: 30, 3: 45, 4: 60 };
export const MESH: Record<Level, number> = { 1: 5, 2: 10, 3: 15, 4: 20 };
/** KEC 152.2: 병렬 인하도선의 최대 간격 [m] */
export const SPACING: Record<Level, number> = { 1: 10, 2: 10, 3: 15, 4: 20 };

/** 둘레를 똑같이 나눌 때의 인하도선 수(2가닥 이상, 간격은 최대 간격 이하) */
export const evenCount = (perimeter: number, level: Level): number => Math.max(2, Math.ceil(perimeter / SPACING[level] - 1e-9));

/** 직사각형(가로 w, 세로 d) 둘레의 자리를 왼쪽 앞 모서리에서 잰 길이로 적는다 */
export const corners = (w: number, d: number): number[] => [0, w, w + d, 2 * w + d];
/** 둘레 등분. first 는 첫 가닥의 자리 */
export function evenPlaces(w: number, d: number, level: Level, first: number): number[] {
  const p = 2 * (w + d);
  const n = evenCount(p, level);
  return Array.from({ length: n }, (_, i) => (first + (p * i) / n) % p);
}
/** 네 모서리에 먼저 하나씩 두고 변마다 최대 간격 이하로 나눈다 */
export function cornerPlaces(w: number, d: number, level: Level): number[] {
  const at = corners(w, d);
  return [w, d, w, d].flatMap((side, i) => {
    const n = Math.max(1, Math.ceil(side / SPACING[level] - 1e-9));
    return Array.from({ length: n }, (_, k) => at[i] + (side * k) / n);
  });
}
/**
 * KEC 152.2 의 2 나 (5): 인하도선이 없어도 되는 노출 모서리인가.
 * 양쪽 인하도선까지가 모두 최대 간격의 절반 이하이거나, 한쪽까지가 4분의 1 이하면 된다.
 */
export function cornerFree(places: readonly number[], corner: number, perimeter: number, level: Level): boolean {
  const s = SPACING[level];
  const gap = (from: number, to: number) => (((to - from) % perimeter) + perimeter) % perimeter;
  const after = Math.min(...places.map((p) => gap(corner, p)));
  const before = Math.min(...places.map((p) => gap(p, corner)));
  return (after <= s / 2 + 1e-9 && before <= s / 2 + 1e-9) || Math.min(after, before) <= s / 4 + 1e-9;
}
/** 둘레의 길이 자리를 평면 좌표(가운데가 원점, x 가로, z 세로)로 */
export function onPerimeter(s: number, w: number, d: number): [number, number] {
  if (s <= w) return [-w / 2 + s, d / 2];
  if (s <= w + d) return [w / 2, d / 2 - (s - w)];
  if (s <= 2 * w + d) return [w / 2 - (s - w - d), -d / 2];
  return [-w / 2, -d / 2 + (s - 2 * w - d)];
}

// ── 회전구체 ─────────────────────────────────────────────

export interface Block { x0: number; x1: number; z0: number; z1: number; h: number }
export interface Point { x: number; y: number; z: number }
/** 예로 든 건물 [m]: 높은 몸채와 낮은 별채. 돌침은 몸채 지붕의 네 모서리에 세운다 */
export const BUILDING: readonly Block[] = [{ x0: -14, x1: 10, z0: -8, z1: 8, h: 24 }, { x0: 10, x1: 22, z0: -8, z1: 8, h: 9 }];
export const rodTips = (height: number): Point[] => (height > 0 ? [-14, 10].flatMap((x) => [-8, 8].map((z) => ({ x, y: 24 + height, z }))) : []);

const across = (b: Block, x: number, z: number) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.z0 - z, 0, z - b.z1));

/**
 * 반지름 r 인 공의 중심을 (x, z) 에 두고 위에서 내려놓을 때 중심이 멈추는 높이와, 그때 닿은 점.
 * 땅, 상자 모양 건물, 돌침(세로 막대)은 모두 땅에서 솟은 것이라 '아래로 내려갈 수 있는 끝'이 하나로 정해진다.
 */
export function rest(x: number, z: number, r: number, tips: readonly Point[] = [], blocks: readonly Block[] = BUILDING): { y: number; touch: Point } {
  let y = r;
  let touch: Point = { x, y: 0, z };
  for (const b of blocks) {
    const d = across(b, x, z);
    if (d >= r - 1e-6) continue;
    const up = b.h + Math.sqrt(r * r - d * d);
    if (up > y) { y = up; touch = { x: Math.min(b.x1, Math.max(b.x0, x)), y: b.h, z: Math.min(b.z1, Math.max(b.z0, z)) }; }
  }
  for (const t of tips) {
    const d = Math.hypot(t.x - x, t.z - z);
    if (d >= r - 1e-6) continue;
    const up = t.y + Math.sqrt(r * r - d * d);
    if (up > y) { y = up; touch = t; }
  }
  return { y, touch };
}

/** 건물 겉면의 한 점과, 거기에 공이 닿는다면 중심이 놓일 수 있는 바깥 방향들 */
export interface Spot extends Point { normals: readonly (readonly [number, number, number])[] }

/** 공이 그 점에 닿을 수 있는가: 그 점에서 바깥으로 r 떨어진 중심 가운데 아무것도 파고들지 않는 자리가 있다 */
export const reachable = (p: Spot, r: number, tips: readonly Point[] = [], blocks: readonly Block[] = BUILDING): boolean =>
  p.normals.some(([nx, ny, nz]) => p.y + r * ny >= rest(p.x + r * nx, p.z + r * nz, r, tips, blocks).y - 1e-6);

const fan = (nx: number, nz: number): [number, number, number][] => Array.from({ length: 46 }, (_, i) => {
  const a = (i * Math.PI) / 90;
  return [nx * Math.sin(a), Math.cos(a), nz * Math.sin(a)];
});
const UP: [number, number, number][] = [[0, 1, 0]];
const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** 건물의 지붕, 벽, 지붕 모서리에 고르게 놓은 점들 */
export function spots(): Spot[] {
  const out: Spot[] = [];
  const [main, low] = BUILDING;
  for (const b of BUILDING) {
    const xs = steps(b.x0, b.x1, (b.x1 - b.x0) / 3);
    const zs = steps(b.z0, b.z1, 4);
    const ys = steps(3, b.h, b.h / 3 - 1);
    // 지붕 속
    for (const x of xs.slice(1, -1)) for (const z of zs.slice(1, -1)) out.push({ x, y: b.h, z, normals: UP });
    // 앞뒤 모서리
    for (const x of xs.slice(1, -1)) for (const s of [-1, 1]) out.push({ x, y: b.h, z: s > 0 ? b.z1 : b.z0, normals: fan(0, s) });
    // 앞뒤 벽
    for (const x of xs.slice(1, -1)) for (const y of ys.slice(0, -1)) for (const s of [-1, 1]) out.push({ x, y, z: s > 0 ? b.z1 : b.z0, normals: [[0, 0, s]] });
  }
  // 옆 모서리와 옆벽. 몸채와 별채가 맞닿은 곳은 별채 지붕 위만 겉면이다
  for (const [x, s, h, from] of [[main.x0, -1, main.h, 0], [main.x1, 1, main.h, low.h], [low.x1, 1, low.h, 0]] as const) {
    for (const z of steps(-8, 8, 4).slice(1, -1)) {
      out.push({ x, y: h, z, normals: fan(s, 0) });
      for (const y of steps(3, h, h / 3 - 1).slice(0, -1)) if (y > from) out.push({ x, y, z, normals: [[s, 0, 0]] });
    }
  }
  return out;
}

/** 한 돌침(높이 h, 평평한 땅)이 높이 hx 인 면에서 지키는 반지름. h ≤ r 일 때 */
export const rodRadius = (h: number, hx: number, r: number): number => Math.sqrt(h * (2 * r - h)) - Math.sqrt(hx * (2 * r - hx));

/** 공을 이리저리 굴렸을 때 (x, 0) 위에서 공의 아랫면이 내려올 수 있는 가장 낮은 높이. 이보다 아래가 이 단면에서 보호되는 공간이다 */
export function floorAt(x: number, r: number, tips: readonly Point[] = [], blocks: readonly Block[] = BUILDING, step = 0.25): number {
  let low = Infinity;
  for (let c = -Math.floor(r / step) * step; c <= r + 1e-9; c += step) {
    low = Math.min(low, rest(x + c, 0, r, tips, blocks).y - Math.sqrt(Math.max(0, r * r - c * c)));
  }
  return low;
}

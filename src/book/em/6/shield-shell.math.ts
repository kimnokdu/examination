/**
 * 아주 긴 원통 껍질(축에 수직인 평등 자계). 자계는 +x, 단면의 좌표는 (x, z).
 * 영역마다 자위가 (A r + B/r) cosθ 꼴이고, 경계에서 자위와 μ ∂/∂r 가 이어진다.
 */
export type Shape = 'thin' | 'thick' | 'double';
/** 껍질의 [안 반지름, 바깥 반지름] */
export const LAYERS: Record<Shape, [number, number][]> = { thin: [[1.4, 1.6]], thick: [[1, 1.6]], double: [[1, 1.15], [1.45, 1.6]] };

export interface Region { r: number; mu: number; A: number; B: number }
export function solve(shape: Shape, mus: number): { regions: Region[]; ratio: number } {
  const regions: Region[] = [{ r: 0, mu: 1, A: 1, B: 0 }];
  let [A, B, mu] = [1, 0, 1];
  for (const [r, next] of LAYERS[shape].flatMap(([a, b]) => [[a, mus], [b, 1]])) {
    const p = A * r + B / r;
    const q = (mu * (A - B / (r * r))) / next;
    A = (p / r + q) / 2;
    B = ((p - q * r) * r) / 2;
    mu = next;
    regions.push({ r, mu, A, B });
  }
  // 바깥의 A 가 1 이 되도록 줄인다
  return { ratio: 1 / A, regions: regions.map((g) => ({ ...g, A: g.A / A, B: g.B / A })) };
}

const regionAt = (regions: Region[], r: number) => {
  let g = regions[0];
  for (const x of regions) if (r >= x.r) g = x;
  return g;
};
/** (x, z) 의 H. 바깥의 평등 자계를 1 로 둔다 */
export function field(regions: Region[], x: number, z: number): [number, number] {
  const r = Math.hypot(x, z);
  const g = regionAt(regions, r);
  const [c, s] = r > 1e-9 ? [x / r, z / r] : [1, 0];
  const b = r > 1e-9 ? g.B / (r * r) : 0;
  const hr = (g.A - b) * c;
  const ht = -(g.A + b) * s;
  return [hr * c - ht * s, hr * s + ht * c];
}
/** 자속선을 따라 일정한 값. 멀리서는 z 와 같다 */
export function flux(regions: Region[], x: number, z: number): number {
  const r = Math.hypot(x, z);
  const g = regionAt(regions, r);
  return g.mu * (g.A * r - g.B / r) * (z / r);
}

/** 멀리서 평등하게 보이도록 같은 간격으로 둔다 */
export const SEEDS = [0.15, 0.45, 0.75, 1.05, 1.35, 1.65, 1.95, 2.25];
export const END = 3;

/** 왼쪽 x = −END 에서 떠난 자속선. 가운데 x = 0 까지 따라가고 거울에 비춘다 */
export function line(regions: Region[], z0: number): [number, number][] {
  const step = 0.01;
  const pts: [number, number][] = [[-END, z0]];
  let [x, z] = pts[0];
  for (let i = 0; i < 1500 && x < 0; i++) {
    const unit = (px: number, pz: number): [number, number] => {
      const [a, b] = field(regions, px, pz);
      const f = Math.hypot(a, b) || 1;
      return [a / f, b / f];
    };
    const [a, b] = unit(x, z);
    const [c, d] = unit(x + (a * step) / 2, z + (b * step) / 2);
    const [px, pz] = [x, z];
    x += c * step;
    z += d * step;
    if (x >= 0) [x, z] = [0, pz + (z - pz) * (-px / (x - px))];
    pts.push([x, z]);
  }
  return [...pts, ...pts.slice(0, -1).reverse().map(([a, b]): [number, number] => [-a, b])];
}
/** 위아래 대칭까지 모두 */
export const lines = (regions: Region[]) => SEEDS.flatMap((z) => [z, -z]).map((z) => line(regions, z));
/** 속의 자계가 바깥의 몇 % 인지. 10% 아래는 유효숫자 두 자리 */
export const percent = (ratio: number) => {
  const v = ratio * 100;
  return v >= 9.95 ? `${Math.round(v)}%` : `${v.toPrecision(2)}%`;
};

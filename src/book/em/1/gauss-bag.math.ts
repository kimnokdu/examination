/** 점전하의 전기력선(곧은 반직선)이 닫힌 면을 몇 번 나가고 들어오는가. 길이의 단위는 그림의 눈금 */
export type V3 = readonly [number, number, number];
export type Shape = 'ball' | 'cup';

/** 반지름은 막대의 눈금(0.05)에서 비켜 놓아 전하가 면 위에 멈추지 않게 한다 */
export const BALL = 1.52;
/** 두꺼운 컵: 속이 빈 공의 위쪽(+y)에 입을 낸 모양. 안팎 반지름과 입의 반각 */
export const CUP = { inner: 0.77, outer: 1.72, mouth: Math.PI / 4 };

export function inside(shape: Shape, [x, y, z]: V3): boolean {
  const r = Math.hypot(x, y, z);
  if (shape === 'ball') return r < BALL;
  return r > CUP.inner && r < CUP.outer && y < r * Math.cos(CUP.mouth);
}

/** 전하의 자리: 가운데에서 왼쪽으로 s 만큼 */
export const chargeAt = (s: number): V3 => [-s, 0, 0];

/** 입체각이 고르게 n 가닥(피보나치 배열) */
export function directions(n: number): V3[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * i + 1) / n;
    const s = Math.sqrt(1 - y * y);
    return [s * Math.cos(golden * i), y, s * Math.sin(golden * i)] as const;
  });
}

export const along = (from: V3, dir: V3, t: number): V3 => [from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t];

export interface Crossing { t: number; out: boolean }
/** from 에서 dir 로 뻗는 반직선이 면을 뚫는 곳. 잘게 나아가다 안팎이 바뀌면 반씩 좁혀 찾는다 */
export function crossings(shape: Shape, from: V3, dir: V3, far = 6, step = 0.01): Crossing[] {
  const found: Crossing[] = [];
  let was = inside(shape, from);
  for (let t = step; t <= far; t += step) {
    const now = inside(shape, along(from, dir, t));
    if (now === was) continue;
    let [a, b] = [t - step, t];
    for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (inside(shape, along(from, dir, m)) === was) a = m; else b = m; }
    found.push({ t: (a + b) / 2, out: was });
    was = now;
  }
  return found;
}

export const RAYS = 48;

export function count(shape: Shape, s: number, n = RAYS) {
  const q = chargeAt(s);
  let [out, back] = [0, 0];
  for (const d of directions(n)) for (const c of crossings(shape, q, d)) { if (c.out) out++; else back++; }
  return { out, back, net: out - back, inside: inside(shape, q) };
}

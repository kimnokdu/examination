export type P = readonly [number, number];

/* 단권변압기(승압). 전압 V, 전류 A, 용량 VA */

export function auto(low: number, high: number, load: number) {
  const input = (high * load) / low;
  return { input, common: input - load, self: (high - low) * load, whole: high * load };
}

/* 3상 단권변압기. 높은 쪽 선간전압을 1, 낮은 쪽을 r 로 둔다 */

export type Three = 'Y' | 'D' | 'V';
const S3 = Math.sqrt(3);
/** 높은 쪽 세 단자 A, B, C. 한 변이 1인 정삼각형, 무게중심이 원점 */
export const HIGH: readonly P[] = [[0, 1 / S3], [0.5, -1 / (2 * S3)], [-0.5, -1 / (2 * S3)]];
export const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Δ 권선에서 낮은 쪽 단자를 내는 자리(권선 길이의 몫). r = 1/2 이면 꼭 가운데 */
export const tapOf = (r: number) => (1 - Math.sqrt(Math.max(0, 1 - (4 * (1 - r * r)) / 3))) / 2;

/** 권선마다 [높은 쪽 끝, 낮은 쪽 단자, 나머지 끝] */
export function windings(kind: Three, r: number): (readonly [P, P, P])[] {
  const [A, B, C] = HIGH;
  if (kind === 'Y') return HIGH.map((h) => [h, mix([0, 0], h, r), [0, 0]] as const);
  if (kind === 'V') return [A, B].map((h) => [h, mix(C, h, r), C] as const);
  return [[A, B], [B, C], [C, A]].map(([p, q]) => [p, mix(p, q, tapOf(r)), q] as const);
}
/** 낮은 쪽 세 단자 */
export const lows = (kind: Three, r: number): P[] => [...windings(kind, r).map((w) => w[1]), ...(kind === 'V' ? [HIGH[2]] : [])];
/** 자기용량 ÷ 부하용량 */
export const share = (kind: Three, r: number) => ({ Y: 1 - r, V: (2 / S3) * (1 - r), D: (1 - r * r) / (S3 * r) })[kind];

/* 3권선변압기. 2차 80 MW + j60 Mvar(지상), 3차에 콘덴서 q Mvar */

export const LOAD = { p: 80, q: 60 };
export function primary(cap: number) {
  const q = LOAD.q - cap;
  const s = Math.hypot(LOAD.p, q);
  return { p: LOAD.p, q, s, pf: LOAD.p / s };
}
/** 같은 기준용량의 %임피던스 셋을 권선마다의 값으로 나눈다 */
export const star = (z12: number, z23: number, z31: number) => [(z12 + z31 - z23) / 2, (z12 + z23 - z31) / 2, (z23 + z31 - z12) / 2];

/* 누설변압기. 무부하 전압과 정격전류를 1, 부하는 저항 R, 권선저항은 0 */

export const X_LEAK = 0.8;
export const X_PLAIN = 0.05;
export const volt = (i: number, x: number) => Math.sqrt(Math.max(0, 1 - (i * x) ** 2));
export function atLoad(r: number, x: number) { const i = 1 / Math.hypot(r, x); return { i, v: i * r, drop: i * x }; }

/* 슬라이닥: 권선 40회를 320° 에 감는다 */

export const TURNS = 40;
export const turnAngle = (k: number) => ((20 + (320 * k) / TURNS) * Math.PI) / 180;

/** 와전류와 표피효과의 셈 */
const MU0 = 4e-7 * Math.PI;

/** 견주어 볼 재료: 도전율 [S/m] 과 비투자율. 철의 비투자율은 견주려고 둔 값이다 */
export const METALS = {
  copper: { name: '구리', sigma: 5.8e7, mu: 1 },
  aluminum: { name: '알루미늄', sigma: 3.5e7, mu: 1 },
  iron: { name: '철', sigma: 1e7, mu: 200 },
} as const;
export type Metal = keyof typeof METALS;
/** 침투깊이 [m] */
export const skinDepth = (f: number, metal: Metal) => 1 / Math.sqrt(Math.PI * f * MU0 * METALS[metal].mu * METALS[metal].sigma);
/** 평평한 도체의 겉에서 깊이 x 인 곳의 전류밀도(겉면의 최댓값이 1). 깊이는 침투깊이로 잰다 */
export const planeWave = (x: number, wt: number) => Math.exp(-x) * Math.cos(wt - x);

type C = [number, number];
/** Σ (j·x²/2)^k / (k!·(k+m)!) · m! 꼴의 급수. m = 0 이 I₀, m = 1 이 2I₁/z 다(z = (1+j)x) */
function series(x: number, m: 0 | 1): C {
  let [re, im]: C = [1, 0];
  let term: C = [1, 0];
  const s = (x * x) / 2;
  for (let k = 1; k < 400; k++) {
    const c = s / (k * (k + m));
    term = [-term[1] * c, term[0] * c];
    re += term[0]; im += term[1];
    if (k > s && Math.hypot(...term) < 1e-17 * Math.hypot(re, im)) break;
  }
  return [re, im];
}
const over = (a: C, b: C): C => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
/** 둥근 도선에서 축에서 u(겉면이 1) 떨어진 곳의 전류밀도 크기. 겉면이 1 이고 q 는 반지름 ÷ 침투깊이 */
export const roundShare = (u: number, q: number) => Math.hypot(...over(series(u * q, 0), series(q, 0)));
/** 둥근 도선의 교류저항 ÷ 직류저항 */
export const roundResistance = (q: number) => over(series(q, 0), series(q, 1))[0];

/** 철심의 자른 면: 한 변이 2(그림의 눈금)인 정사각형을 n 장으로 나눈다. 한 장은 두께 t(y), 폭 w(z) */
export const CORE = { side: 2, period: 6 };
/** 한 장 속의 흐름 함수. 등고선이 와전류의 길이고 기울기가 전류밀도다(σ·dB/dt = 1) */
export function eddyPsi(y: number, z: number, t: number, w: number): number {
  let sum = 0;
  for (let k = 1; k < 60; k += 2) {
    const a = (k * Math.PI) / t;
    const cosh = Math.exp(a * (Math.abs(z) - w / 2)) * (1 + Math.exp(-2 * a * Math.abs(z))) / (1 + Math.exp(-a * w));
    sum += (((k - 1) / 2) % 2 ? -1 : 1) * (Math.cos(a * y) * (1 - cosh)) / k ** 3;
  }
  return ((4 * t * t) / Math.PI ** 3) * sum;
}
/** ψ 가 가운데의 level 배인 닫힌 길(y, z). x 축에 오른손 엄지를 맞춘 쪽(y → z)으로 돈다 */
export function eddyLoop(level: number, t: number, w: number, n = 96): [number, number][] {
  const want = level * eddyPsi(0, 0, t, w);
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    let [lo, hi] = [0, 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))];
    const at = (s: number): [number, number] => [(s * Math.cos(a) * t) / 2, (s * Math.sin(a) * w) / 2];
    for (let j = 0; j < 40; j++) { const mid = (lo + hi) / 2; if (eddyPsi(...at(mid), t, w) > want) lo = mid; else hi = mid; }
    return at(lo);
  });
}
/** 와전류손: n 장으로 나눈 철심이 한 덩어리일 때의 몇 배인가 */
export function eddyLoss(n: number): number {
  const one = (t: number, w: number) => {
    let s = 0;
    for (let k = 1; k < 60; k += 2) s += Math.tanh((k * Math.PI * w) / (2 * t)) / k ** 5;
    return ((w * t ** 3) / 12) * (1 - ((192 * t) / (Math.PI ** 5 * w)) * s);
  };
  return (n * one(CORE.side / n, CORE.side)) / one(CORE.side, CORE.side);
}

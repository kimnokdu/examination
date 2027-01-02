/** 6-4의 셈. 고리의 두 갈래를 옆으로 H_c 만큼 민 쌍곡탄젠트로 둔 모형이다(실제 재료의 값은 재료마다 다르다) */
export const MU0 = 4e-7 * Math.PI;

export interface Iron { Bs: number; Hc: number; a: number; Hm: number }
/** 무른 재료와 단단한 재료의 보기. H 는 AT/m, B 는 T */
export const SOFT: Iron = { Bs: 1.6, Hc: 50, a: 30, Hm: 200 };
export const HARD: Iron = { Bs: 1.2, Hc: 50000, a: 25000, Hm: 150000 };

/** 자계를 줄일 때의 갈래(위)와 키울 때의 갈래(아래) */
export const falling = (m: Iron, H: number) => m.Bs * Math.tanh((H + m.Hc) / m.a);
export const rising = (m: Iron, H: number) => m.Bs * Math.tanh((H - m.Hc) / m.a);
/** 자화하지 않은 재료에서 처음 키울 때의 곡선(두 갈래의 가운데) */
export const initial = (m: Iron, H: number) => (falling(m, H) + rising(m, H)) / 2;

/** 잔류자기: H 를 0 으로 되돌렸을 때의 B */
export const remanence = (m: Iron) => falling(m, 0);

/** 비투자율 B/(μ0 H) */
export const muR = (m: Iron, H: number) => initial(m, H) / (MU0 * H);
/** 초투자율(H→0 의 기울기) */
export const muInitial = (m: Iron) => (m.Bs / Math.cosh(m.Hc / m.a) ** 2 / m.a) / MU0;
/** 최대 비투자율과 그 자계 */
export function muMax(m: Iron): { H: number; mu: number } {
  let best = { H: m.Hm, mu: muR(m, m.Hm) };
  for (let i = 1; i <= 4000; i++) {
    const H = (m.Hm * i) / 4000;
    const mu = muR(m, H);
    if (mu > best.mu) best = { H, mu };
  }
  return best;
}

/** 한 바퀴 ∮H dB [J/m³]. 아래 갈래로 올라가고 위 갈래로 내려온다 */
export function loopArea(m: Iron, n = 4000): number {
  let sum = 0;
  const h = (2 * m.Hm) / n;
  for (let i = 0; i < n; i++) {
    const H = -m.Hm + (i + 0.5) * h;
    sum += (falling(m, H) - rising(m, H)) * h;
  }
  return sum;
}

/** 움직임 한 번에서 처음 곡선이 차지하는 몫 */
export const FIRST = 0.2;
/** 때 q(0~1)의 자계와 자속밀도. 먼저 0에서 키우고, 그다음 고리를 한 바퀴 돈다 */
export function trip(m: Iron, q: number): { H: number; B: number; leg: 'first' | 'fall' | 'rise' } {
  if (q < FIRST) {
    const H = (m.Hm * q) / FIRST;
    return { H, B: initial(m, H), leg: 'first' };
  }
  const a = (2 * Math.PI * (q - FIRST)) / (1 - FIRST);
  const H = m.Hm * Math.cos(a);
  return a <= Math.PI ? { H, B: falling(m, H), leg: 'fall' } : { H, B: rising(m, H), leg: 'rise' };
}

/** 영구자석의 감자곡선(둘째 사분면). h = |H|/H_c, c 가 클수록 볼록하다 */
export interface Magnet { name: string; Br: number; Hc: number; c: number }
export const MAGNETS = {
  alnico: { name: '알니코', Br: 1.2, Hc: 50e3, c: 0.75 },
  ferrite: { name: '페라이트', Br: 0.4, Hc: 250e3, c: 0 },
  neo: { name: '네오디뮴', Br: 1.2, Hc: 900e3, c: 0 },
} satisfies Record<string, Magnet>;
export type MagnetKind = keyof typeof MAGNETS;

/** 되돌리는 자계의 크기 K(= −H)에서의 B */
export const demagB = (m: Magnet, K: number) => (m.Br * (1 - K / m.Hc)) / (1 - (m.c * K) / m.Hc);
/** 동작점: 감자곡선과 직선 B = p μ0 K 가 만나는 곳. p = l_m S_g / (l_g S_m) */
export function operate(m: Magnet, p: number): { K: number; B: number; BH: number } {
  let [lo, hi] = [0, m.Hc];
  for (let i = 0; i < 60; i++) {
    const K = (lo + hi) / 2;
    if (demagB(m, K) > p * MU0 * K) lo = K; else hi = K;
  }
  const B = demagB(m, lo);
  return { K: lo, B, BH: B * lo };
}
/** 에너지적 BH 가 가장 큰 자리 */
export function bestPoint(m: Magnet): { K: number; B: number; BH: number; p: number } {
  const h = m.c > 0 ? (1 - Math.sqrt(1 - m.c)) / m.c : 0.5;
  const K = h * m.Hc;
  const B = demagB(m, K);
  return { K, B, BH: B * K, p: B / (MU0 * K) };
}

/** p 막대(0~100)를 0.3 ~ 40 사이에서 곱으로 나눈다 */
export const pOf = (s: number) => 0.3 * (40 / 0.3) ** (s / 100);

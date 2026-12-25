/**
 * 검전기의 전하 모형. 대전 막대의 전하를 sign(±1)이라 한다.
 * 막대가 d 만큼 떨어져 있으면 그 전하의 pull(d) 배(0~1)가 금박 쪽으로 밀려난다. 전하는 금속판과 금박이 이룬 도체 안에서만 옮겨 가므로
 * 접지하지 않으면 합이 그대로이고, 접지하면 금박의 전하가 없어질 때까지 땅과 주고받는다.
 * pull 의 크기는 경향(가까울수록 크다)을 보이려고 정한 것이다.
 */
export interface ScopeState { sign: 1 | -1; rod: boolean; d: number; ground: boolean; trapped: boolean }
/** 막대 없이 남은 전하 가운데 금박에 가는 몫 */
export const LEAF = 0.5;
/** 손가락을 댈 때의 막대 거리 */
export const D0 = 0.6;
export const pull = (d: number) => 0.75 / (1 + d * d);
/** 막대까지의 거리 막대 */
export const RANGE = { min: 0.3, max: 1.5, step: 0.15 };
/** 판과 금박 한 장에 마련해 두는 전하 그림의 수 */
export const MARKS = { plate: 14, leaf: 4 };
/** 그림의 전하 하나가 뜻하는 양 */
const UNIT = 0.1;

export function charges({ sign, rod, d, ground, trapped }: ScopeState) {
  const k = rod ? pull(d) : 0;
  const total = (ground ? -(k * sign) / LEAF : trapped ? -(pull(D0) * sign) / LEAF : 0) || 0;
  const leaves = (ground ? 0 : LEAF * total + k * sign) || 0;
  return { total, leaves, plate: total - leaves };
}

/** 그림에 그릴 전하의 개수(부호 포함). 합이 맞도록 판의 것은 전체에서 금박의 것을 뺀다 */
export function counts(s: ScopeState) {
  const q = charges(s);
  const total = Math.round(q.total / UNIT) || 0;
  const each = Math.round(q.leaves / (2 * UNIT)) || 0;
  return { each, plate: total - 2 * each };
}

/** 금박이 벌어진 각은 전하량을 따라 이어서 변한다. 다만 그릴 전하가 없으면 닫아 둔다 */
export const leafAngle = (s: ScopeState) => (counts(s).each === 0 ? 0 : opening(charges(s).leaves));

/** 화면의 글. 전하가 있지만 하나를 그리기에 모자라면 '거의 없음' */
export function word(n: number, q: number): string {
  if (n !== 0) return n > 0 ? `+ ${n}개` : `− ${-n}개`;
  return Math.abs(q) < 1e-9 ? '알짜 전하 없음' : '거의 없음';
}

/**
 * 금박 한 장이 연직에서 벌어진 각(라디안). 두 금박 끝의 같은 부호 전하가 미는 힘(1/거리²)과 무게의 돌림힘이 비기는 sin³θ / cosθ = C q².
 */
export function opening(q: number): number {
  const want = 0.5 * q * q;
  let [lo, hi] = [0, Math.PI / 2];
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (Math.sin(m) ** 3 / Math.cos(m) > want) hi = m; else lo = m;
  }
  return want < 1e-12 ? 0 : lo;
}

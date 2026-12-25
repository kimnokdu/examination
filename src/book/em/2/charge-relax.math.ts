/**
 * 도체 속에서 전하가 겉면으로 모이는 과정. 시각 u 는 완화시간 τ 를 1 로 잰 것이다(τ = ε/도전율).
 * 옴의 법칙을 따르는 균일한 도체에서는 속의 전하밀도와 전계가 e^(−u) 로 줄고, 줄어든 만큼이 겉면에 쌓인다.
 */
export const inside = (u: number) => Math.exp(-u);
export const onSurface = (u: number) => 1 - Math.exp(-u);

export type Dot = [number, number];
/** 남는 전하를 나타내는 점의 수 */
export const DOTS = 24;

/** 반지름 1 인 원판에 고르게 흩은 자리(해바라기 씨 배열) */
const scattered: Dot[] = Array.from({ length: DOTS }, (_, i) => {
  const [r, a] = [0.86 * Math.sqrt((i + 0.5) / DOTS), i * 2.39996];
  return [r * Math.cos(a), r * Math.sin(a)];
});
/** 처음 각도의 차례대로, 겉면에서는 고른 간격으로 선다 */
const order = scattered.map((_, i) => i).sort((a, b) => Math.atan2(scattered[a][1], scattered[a][0]) - Math.atan2(scattered[b][1], scattered[b][0]));
const landing: Dot[] = [];
order.forEach((i, k) => { const a = -Math.PI + ((k + 0.5) / DOTS) * 2 * Math.PI; landing[i] = [Math.cos(a), Math.sin(a)]; });
/** i 번째 점이 겉면에 닿는 시각. 닿은 점의 수가 DOTS × (1 − e^(−u)) 를 따르게 정한다 */
export const arrival = (i: number) => -Math.log(1 - (((i * 7) % DOTS) + 0.5) / DOTS);

export function dotAt(i: number, u: number): Dot {
  const k = Math.min(1, u / arrival(i));
  const [a, b] = [scattered[i], landing[i]];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
export const arrived = (u: number) => scattered.filter((_, i) => u >= arrival(i)).length;

/**
 * 남는 전하가 고르게 차 있다가 겉면으로 가는 도체구의 전계. r 은 반지름을 1 로 잰 거리, 값은 겉면 바로 밖의 세기를 1 로 잰 것.
 * 속은 r·e^(−u), 밖은 1/r² 로 시각과 상관없다(감싼 전하가 그대로다).
 */
export const ballField = (r: number, u: number) => (r < 1 ? r * inside(u) : 1 / (r * r));

/** 평등 전계 E0 속의 도체판. 값은 E0 를 1 로 잰 것 */
export const slab = (u: number) => ({ outer: 1, induced: onSurface(u), net: inside(u) });

/**
 * 전자접촉기의 한 번 동작. phase 는 0~1 (코일을 넣고 다시 끊기까지). 느리게 늘여 그린 것이다.
 * 가동 철심의 내려간 정도 stroke 는 0(복귀) ~ 1(붙음). 주접점은 철심이 다 붙기 전에 먼저 닿아 눌린다.
 */
export const ON = 0.15;
export const OFF = 0.65;
export const MOVE = 0.15;
export const TOUCH = 0.7;
/** 떨어진 직후 아크가 이어지는 시간(다음 전류 0점까지) */
export const ARC_TIME = 0.04;

const ease = (u: number) => u * u * (3 - 2 * u);
const clamp = (u: number) => Math.max(0, Math.min(1, u));

export const coil = (phase: number) => phase >= ON && phase < OFF;
export function stroke(phase: number): number {
  if (phase < ON) return 0;
  if (phase < OFF) return ease(clamp((phase - ON) / MOVE));
  return 1 - ease(clamp((phase - OFF) / MOVE));
}
/** 주접점이 떨어지는 때: 내려간 정도가 TOUCH 아래로 */
export const PART = (() => {
  let [a, b] = [OFF, OFF + MOVE];
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (stroke(m) >= TOUCH) a = m; else b = m; }
  return b;
})();

export function state(phase: number) {
  const s = stroke(phase);
  const touch = s >= TOUCH;
  const arc = !touch && phase >= PART && phase < PART + ARC_TIME;
  return { coil: coil(phase), stroke: s, touch, arc, flows: touch || arc };
}

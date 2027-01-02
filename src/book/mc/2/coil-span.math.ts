import { RAD } from './sync-machine.math';

export const slotStep = 30;
export const spanFactor = (slots: number, n = 1) => Math.abs(Math.cos(n * (6 - slots) * slotStep * RAD / 2));
export const spreadFactor = (count: number) => count === 1 ? 1 : Math.cos(slotStep * RAD / 2);

// 한 변의 진폭은 전절권 기본파 기준의 절반. 홀수차만 비교한다.
export function sides(slots: number, n: number) {
  const lag = n * (6 - slots) * slotStep * RAD;
  const first = (t: number) => Math.sin(n * t) / 2;
  const second = (t: number) => Math.sin(n * t + lag) / 2;
  return { first, second, sum: (t: number) => first(t) + second(t) };
}

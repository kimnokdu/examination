import { neededEmf, RAD, terminalVoltage } from './sync-machine.math';

/** 상전압 200 V, 한 상의 기전력 240 V. 3상 합계 [kW] */
export const output = (angle: number, xs: number) => 3 * 200 * 240 * Math.sin(angle * RAD) / (1000 * xs);

export const connect = 1;
/** 무부하를 1로 둔 전압. 전류 크기와 역률을 지정하고 E의 응답을 한 시정수로 근사한다. */
export function response(t: number, sign: number, automatic: boolean) {
  if (t < connect) return { e: 1, v: 1 };
  const theta = sign * Math.acos(0.8);
  const x = 0.25;
  const target = neededEmf(1, 1, x, theta);
  const e = automatic ? target + (1 - target) * Math.exp(connect - t) : 1;
  return { e, v: e * terminalVoltage(x / e, theta).v };
}

/** 정전에너지와 정전력 */
import { K, potentialMatrix } from './two-conductor.math';

export type Hold = 'Q' | 'V';
/** 평행판의 간격을 처음의 k 배로 벌린다. 모든 값은 처음(k = 1)을 1로 본다. 전원을 떼면 Q, 이으면 V 가 그대로다 */
export function apart(k: number, hold: Hold) {
  const C = 1 / k;
  const V = hold === 'V' ? 1 : k;
  const Q = C * V;
  const E = V / k;
  return { C, Q, V, E, W: (C * V * V) / 1, F: E * E };
}
/** 1에서 k 배까지 벌리는 동안의 에너지 셈(처음 에너지 = 1). 손이 한 일 = 저장 에너지의 변화 + 전원이 받은 것 */
export function ledger(k: number, hold: Hold) {
  const stored = apart(k, hold).W - 1;
  // 전원이 받은 것 = 전압 × 되돌아간 전하. 처음 QV 는 처음 에너지의 2배다
  const source = hold === 'V' ? 2 * (1 - 1 / k) : 0;
  return { hand: stored + source, stored, source };
}

/** 판 사이의 그림: 면전하밀도가 처음의 s 배, 간격이 k 배. 힘과 에너지는 (1, 1)을 1로 본다 */
export const pulled = (s: number, k: number) => ({ lines: 8 * s, force: s * s, energy: s * s * k });

/** 반지름 a [m]인 같은 도체구 둘, 중심 사이 d [m], 전하 q1·q2 [C]의 정전에너지 [J] */
export function spheresEnergy(a: number, d: number, q1: number, q2: number) {
  const P = potentialMatrix({ a, b: a, d });
  return (K / 2) * (P[0][0] * q1 * q1 + 2 * P[0][1] * q1 * q2 + P[1][1] * q2 * q2);
}
/** 전하를 그대로 둔 채의 힘 F = −dW/dd [N]. 양수면 밀어내고 음수면 당긴다 */
export const spheresForce = (a: number, d: number, q1: number, q2: number, h = 1e-5) =>
  -(spheresEnergy(a, d + h, q1, q2) - spheresEnergy(a, d - h, q1, q2)) / (2 * h);
/** 두 구를 점전하로 본 쿨롱의 힘 [N] */
export const coulombForce = (d: number, q1: number, q2: number) => (K * q1 * q2) / (d * d);

/** 평행판 콘덴서에 유전체판을 옆에서 밀어 넣는 셈. 모든 값은 넣기 전(f = 0)을 1로 본다. 가장자리의 휘어짐은 뺀다 */

/** 그림에 쓰는 유전체의 비유전율 */
export const ER = 4;
/** 넣기 전 한 판의 전하를 나타내는 알의 수 */
export const N0 = 24;
/** 전원을 뗀 채(Q 일정) 또는 이은 채(V 일정) */
export type Mode = 'Q' | 'V';

export function slab(f: number, mode: Mode) {
  // 유전체가 없는 넓이와 있는 넓이가 나란히(병렬) 놓인 것과 같다
  const C = 1 - f + ER * f;
  const V = mode === 'V' ? 1 : 1 / C;
  return { C, V, Q: C * V, E: V };
}

/** 한 판에 놓을 알의 수. 빈 쪽과 유전체 쪽의 진전하(free), 유전체 겉의 분극전하(bound) */
export function marks(f: number, mode: Mode) {
  const { E, Q } = slab(f, mode);
  const total = Math.round(N0 * Q);
  const filled = Math.round(N0 * ER * E * f);
  return { empty: total - filled, filled, bound: Math.round(N0 * (ER - 1) * E * f) };
}

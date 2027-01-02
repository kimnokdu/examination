/** 압전·초전 결정 그림의 셈. 자발분극은 위(+y)를 향한다. v 는 −1~1: 힘은 +가 누름, 온도는 +가 가열 */
export type Act = 'along' | 'side' | 'heat';

/** 한 전극에 남는 전하의 알 수의 끝값 */
export const FULL = 12;
/** 옆에서 누를 때의 분극 변화는 위아래로 누를 때의 절반쯤이고 부호가 반대다 */
const GAIN: Record<Act, number> = { along: -1, side: 0.5, heat: -1 };

/** 분극의 변화(위아래로 끝까지 누를 때의 크기를 1로) */
export const change = (act: Act, v: number) => GAIN[act] * v + 0;

/** 윗면 전극에 남는 전하의 부호와 알 수. 분극이 늘면 +, 줄면 − 다. 아랫면은 반대 */
export function surface(act: Act, v: number) {
  const dP = change(act, v);
  return { sign: Math.sign(dP), count: Math.round(FULL * Math.abs(dP)) };
}

/** 겉모양의 배율(너비, 높이). 크게 키워 그린다 */
export function shape(act: Act, v: number): [number, number] {
  if (act === 'along') return [1 + 0.05 * v, 1 - 0.1 * v];
  if (act === 'side') return [1 - 0.1 * v, 1 + 0.05 * v];
  return [1 + 0.05 * v, 1 + 0.05 * v];
}

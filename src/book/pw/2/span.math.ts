export function span(S: number, T: number, W = 12) {
  const D = (W * S * S) / (8 * T);
  return { D, extra: (8 * D * D) / (3 * S), pull: Math.hypot(T, (W * S) / 2) };
}
export const displacement = (u: number, n: number) => Math.sin(n * Math.PI * u);

export type Shake = 0 | 1 | 2;
/** 그림 한 바퀴(초)와 도약에서 얼음이 떨어지는 때(한 바퀴에서의 자리) */
export const PERIOD = 8;
export const DROP_AT = 0.2;
/**
 * 한 바퀴의 q(0~1) 자리에서 정지 위치로부터 벗어난 정도(아래가 +, 가장 클 때 1).
 * 0 미풍진동: 잦은 떨림, 1 갤로핑: 느린 흔들림, 2 도약: 얼음 무게로 처져 있다가 떨어진 뒤 솟고 차츰 잦아든다
 */
export function swing(kind: Shake, q: number): number {
  if (kind < 2) return Math.cos(2 * Math.PI * (kind ? 2 : 16) * q);
  if (q < DROP_AT) return 1;
  const s = (q - DROP_AT) / (1 - DROP_AT);
  return Math.exp(-4 * s) * Math.cos(2 * Math.PI * 3 * s);
}

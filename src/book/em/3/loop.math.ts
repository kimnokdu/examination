/** 강유전체의 전기이력과 보통 유전체의 직선. E 는 막대 끝의 전계를 1, D 는 포화한 분극을 1로 본 모형이다 */
export type Matter = 'ferro' | 'plain';

/** 항전계와 가파르기(모형) */
export const EC = 0.4;
const W = 0.22;

/** 전계를 키우는 중(up)이거나 줄이는 중의 전속밀도 */
export function flux(matter: Matter, E: number, up: boolean) {
  if (matter === 'plain') return 0.25 * E;
  return Math.tanh((E + (up ? -EC : EC)) / W);
}
/** 잔류분극(전계를 줄여 0이 된 때의 D) */
export const remnant = flux('ferro', 0, false);

/** 시간 막대의 자리 q 에서의 전계와 방향. 0에서는 −끝에서 올라가기 시작한다 */
export function drive(q: number) {
  const up = q < 0.5;
  return { E: up ? -1 + 4 * q : 3 - 4 * q, up };
}

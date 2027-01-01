/** 리니어모터: 둥근 전동기를 잘라 편 모양. s 는 고정자를 따라 잰 길이, h 는 고정자 면에서 회전자 쪽으로 잰 높이 */
export const R = 0.92;
export const LEN = 2 * Math.PI * R;
export const POLES = 4;
/** 극간격 */
export const TAU = LEN / POLES;
/** 전원 한 주기(그림의 초)와 판이 늦는 정도 */
export const CYCLE = 4;
export const SLIP = 0.25;
/** 홈 12개에 놓인 상(극 하나에 세 홈): a, −c, b, −a, c, −b */
export const BELT = [['a', 1], ['c', -1], ['b', 1], ['a', -1], ['c', 1], ['b', -1]] as const;
export const SLOTS = 12;
export const slotAt = (i: number) => -LEN / 2 + ((i + 0.5) * LEN) / SLOTS;
const LAG = { a: 0, b: (2 * Math.PI) / 3, c: (4 * Math.PI) / 3 };
/** i 번째 홈의 도체 전류(앞쪽으로 나오는 쪽이 +) */
export const slotCurrent = (i: number, t: number) => { const [ph, sign] = BELT[i % 6]; return sign * Math.cos((2 * Math.PI * t) / CYCLE - LAG[ph]); };
/** 고정자에서 판으로 나가는 쪽이 + 인 자속밀도. 홈의 전류가 cos(ωt − πx/τ) 이면 기울기가 전류에 비례한다 */
export const field = (s: number, t: number) => Math.sin((Math.PI * (s - slotAt(0))) / TAU - (2 * Math.PI * t) / CYCLE);
/** 동기속도 2τf 와 판의 속도(그림의 단위/초) */
export const syncSpeed = (2 * TAU) / CYCLE;
export const plateShift = (t: number) => syncSpeed * (1 - SLIP) * t;
/** open 0 은 둥근 것, 1 은 편 것. 자리와 기운 각, 높이 h 에서 길이가 줄어드는 비율 */
export function bend(s: number, h: number, open: number) {
  const k = (1 - open) / R;
  const a = k * s;
  const shrink = 1 - k * h;
  if (k < 1e-6) return { x: s, y: h, a: 0, shrink: 1 };
  return { x: Math.sin(a) * (1 / k - h), y: 1 / k - Math.cos(a) * (1 / k - h), a, shrink };
}

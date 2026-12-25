/** 회전자계 그림이 쓰는 식. 그림과 시험이 같은 식을 본다. */
const TAU = Math.PI * 2;

/** 3상 전류(최댓값 1). seq = -1 이면 b와 c가 바뀐 역상 */
export function phaseCurrents(wt: number, seq: 1 | -1 = 1) {
  return { a: Math.cos(wt), b: Math.cos(wt - (seq * TAU) / 3), c: Math.cos(wt + (seq * TAU) / 3) };
}
/** 세 상의 기자력을 벡터로 더한 값. 크기는 언제나 1.5 다 */
export function resultant(wt: number, seq: 1 | -1 = 1): { x: number; y: number } {
  const i = phaseCurrents(wt, seq);
  return { x: i.a + i.b * Math.cos(TAU / 3) + i.c * Math.cos((2 * TAU) / 3), y: i.b * Math.sin(TAU / 3) + i.c * Math.sin((2 * TAU) / 3) };
}
export interface Turning { poles: number; seq: 1 | -1; slip: number }
/** 공극의 자속밀도(바깥쪽 +, 최댓값 1). theta: 고정자에서 잰 각 */
export const airGap = (theta: number, wt: number, p: Turning) => Math.cos((p.poles / 2) * theta - p.seq * wt);
/** 회전자가 돌아간 각 */
export const rotorAngle = (wt: number, p: Turning) => (p.seq * (1 - p.slip) * wt) / (p.poles / 2);
/** 최대 토크가 나는 슬립(r2/x2) */
export const SM = 0.2;
/** 도체에 흐르는 전류. 슬립이 커질수록 크지만, 리액턴스 때문에 전압보다 늦어진다. 앞쪽(+z)으로 나오는 쪽이 + */
export function barCurrent(theta: number, wt: number, p: Turning): number {
  const amp = p.slip / Math.hypot(p.slip, SM);
  const lag = Math.atan2(p.slip, SM);
  return p.seq * amp * Math.cos((p.poles / 2) * theta - p.seq * wt + p.seq * lag);
}
/** 토크의 비(최대 토크 = 1) */
export const torqueRatio = (s: number) => (s === 0 ? 0 : 2 / (s / SM + SM / s));
export const syncSpeed = (f: number, poles: number) => (120 * f) / poles;

/** 회전자계 그림이 쓰는 식. 그림과 시험이 같은 식을 본다. */
const TAU = Math.PI * 2;

/** 3상 전류(최댓값 1). seq = -1 이면 b와 c가 바뀐 역상 */
export function phaseCurrents(wt: number, seq: 1 | -1 = 1) {
  return { a: Math.cos(wt), b: Math.cos(wt - (seq * TAU) / 3), c: Math.cos(wt + (seq * TAU) / 3) };
}
/** 세 상의 자계를 벡터로 더한 값. 크기는 언제나 1.5 다 */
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

/** 켠 상: a만, a+b, 모두 */
export type Phases = 'a' | 'ab' | 'abc';
type Show = { each: boolean; sum: boolean; flux: boolean; poles: boolean };
type Choice = { on: { a: boolean; b: boolean; c: boolean }; poles: 2 | 4 | 6; show: Show };
const ALL = { a: true, b: true, c: true };

/** 켠 상을 고를 때 함께 바꾸는 값. 상별 화살표는 2극에서만 그리므로 2극으로 돌아간다 */
export function withPhases(v: Phases, now: Choice): Partial<Choice> {
  if (v === 'abc' && now.on.b && now.on.c) return {};
  return { on: { a: true, b: v !== 'a', c: v === 'abc' }, poles: 2, show: { each: true, sum: v !== 'a', flux: false, poles: false } };
}
/** 극수를 고를 때 함께 바꾸는 값. 4극과 6극은 세 상을 모두 켜고 자속과 자극으로 본다 */
export function withPoles(poles: 2 | 4 | 6): Partial<Choice> {
  return poles === 2 ? { poles } : { poles, on: ALL, show: { each: false, sum: false, flux: true, poles: true } };
}
/** 지금 그림의 자계가 실제로는 어떻게 움직이는가. slow 는 그림이 느린 배수 */
export function motionNote(now: Pick<Choice, 'on' | 'poles'>, f: number, slow: number): string {
  const tail = `그림은 약 ${slow}배 느리다.`;
  if (now.on.a && now.on.b && now.on.c) return `${f} Hz, ${now.poles}극이면 이 자계는 실제로 1분에 ${syncSpeed(f, now.poles).toLocaleString('ko-KR')}바퀴 돈다. ${tail}`;
  if (now.on.b) return `돌기는 하지만 길이가 한 상 최댓값의 0.5배와 1.5배 사이에서 바뀐다. ${tail}`;
  return `돌지 않고 1초에 ${f}번 같은 변화를 되풀이한다. ${tail}`;
}

/** 막대 끝의 전류 표시 반지름. 힘의 화살표는 여기서 시작한다 */
export const MARK = 0.09;
/**
 * 각 theta 의 막대가 받는 힘의 화살표. 막대의 자리(x, y)에서 표시의 가장자리로 비켜 시작한다.
 * 방향은 F = I × B (전류는 z, 자속은 바깥쪽)
 */
export function barForce(center: { x: number; y: number }, theta: number, wt: number, p: Turning) {
  const I = barCurrent(theta, wt, p), B = airGap(theta, wt, p);
  const out = { x: center.x / Math.hypot(center.x, center.y), y: center.y / Math.hypot(center.x, center.y) };
  const dir = { x: -out.y, y: out.x }; // z × 바깥
  const len = I * B * 0.56;
  const side = Math.sign(len);
  return { from: { x: center.x + dir.x * MARK * side, y: center.y + dir.y * MARK * side }, dir, len };
}

/**
 * 동기기의 방향과 크기. 이 장의 그림이 모두 이 약속을 쓴다.
 * 앞(+z)에서 보아 반시계가 도는 쪽, 각은 a상 코일의 축(+x)에서 반시계로 잰 전기각(라디안).
 * a 도체는 90°, a′ 도체는 270° 자리다. 기전력과 전류는 a 도체에서 앞으로 나오는 쪽이 +.
 */
import { phaseCurrents, resultant, syncSpeed } from '../5/rotating-field.math';

export { syncSpeed };
export const TAU = 2 * Math.PI;
export const RAD = Math.PI / 180;
export type PhaseName = 'a' | 'b' | 'c';
export type SyncMode = 'generator' | 'motor';

/** 회전자의 N극이 rotor 각에 있을 때 세 상의 기전력(최댓값 1). e = −dλ/dt, λ_a = cos(rotor) */
export const phaseEmf = (rotor: number) => phaseCurrents(rotor - Math.PI / 2);
/** a상 코일을 지나는 자속(최댓값 1) */
export const coilFlux = (rotor: number) => Math.cos(rotor);
/** 정격 속도로 turns 바퀴 도는 시간을 가로축으로 둔 파형의 눈금. 주기가 끝나는 자리에만 놓는다(2극, 가로축은 정격 속도의 위상) */
export const cycleTicks = (turns: number, speed: number): [number, string][] =>
  Array.from({ length: Math.floor(turns * speed + 1e-9) + 1 }, (_, n) => [(n * TAU) / speed, n ? `${n}주기` : '0']);
/** 1상의 유기기전력(실효값). w: 한 상의 직렬 권수, phi: 1극당 자속, kw: 권선계수 */
export const phaseVoltage = (f: number, w: number, phi: number, kw = 1) => 4.44 * kw * f * w * phi;
/** 회전자 둘레의 속도 [m/s]. D [m], N [rpm] */
export const rimSpeed = (D: number, N: number) => (Math.PI * D * N) / 60;

/** 기전력이 a상에서 가장 클 때부터 잰 위상 wt 와 회전자의 각 */
export const rotorAt = (wt: number) => wt + Math.PI / 2;
/**
 * 전류의 위상이 기전력보다 psi 만큼 늦을 때(라디안, 늦으면 +) 앞으로 나오는 전류.
 * 전동기는 전류를 들어가는 쪽으로 재므로 앞으로 나오는 쪽으로는 부호가 반대다
 */
export function outCurrents(wt: number, psi: number, mode: SyncMode) {
  const i = phaseCurrents(wt - psi);
  const s = mode === 'motor' ? -1 : 1;
  return { a: s * i.a, b: s * i.b, c: s * i.c };
}
/** 전기자 전류가 만드는 자계의 방향(고정자에서 잰 각) */
export function armatureAngle(wt: number, psi: number, mode: SyncMode) {
  const r = resultant(wt - psi);
  const s = mode === 'motor' ? -1 : 1;
  return Math.atan2(s * r.y, s * r.x);
}
/** 전기자 자계를 회전자에서 본 두 몫. d: N극 쪽(직축), q: N극보다 도는 쪽으로 90° 앞(횡축) */
export function reactionParts(psi: number, mode: SyncMode, size = 1) {
  const a = armatureAngle(0, psi, mode) - rotorAt(0);
  return { d: size * Math.cos(a), q: size * Math.sin(a) };
}
/** 그림에서 전기자 자계의 크기(계자의 자계가 1). 알아보기 쉽게 고른 값 */
export const REACTION = 0.5;

/** 계자를 그대로 둔 발전기(R_a 무시). E = 1, x = X_s·I/E, theta: 부하의 역률각(지상 +). 단자전압과 상차각 */
export function terminalVoltage(x: number, theta: number) {
  const v = -x * Math.sin(theta) + Math.sqrt(1 - (x * Math.cos(theta)) ** 2);
  return { v, delta: Math.atan2(x * Math.cos(theta), v + x * Math.sin(theta)) };
}
/** 단자전압 V 를 내는 데 필요한 1상의 유기기전력(R_a 무시). theta: 역률각(지상 +) */
export const neededEmf = (V: number, I: number, Xs: number, theta: number) => Math.hypot(V * Math.cos(theta), V * Math.sin(theta) + I * Xs);

/** 전류의 위상 psi(도, 지상 +)에 따른 작용의 이름 */
export function reactionName(psi: number, mode: SyncMode): string {
  const { d, q } = reactionParts(psi * RAD, mode);
  if (Math.abs(d) < 1e-6) return '교차자화작용';
  const main = d > 0 ? '증자작용' : '감자작용';
  return Math.abs(q) < 1e-6 ? main : `교차자화에 ${d > 0 ? '증자' : '감자'}가 섞임`;
}

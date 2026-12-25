/** 움직이는 도체의 기전력. 좌표는 화면의 (x 오른쪽, y 위, z 앞) */
import { cross, dot, type Vec } from '../1/vec-product.math';

/** 막대의 두 끝: 가는 +z, 나는 −z 에 있다. 화면을 돌려도 변하지 않는 이름이다 */
export const endWithPlus = (emf: number) => (emf > 0 ? '가' : '나');
/** 레일 위의 막대: 저항이 있는 왼쪽 끝, 두 레일의 z, 막대가 오가는 가운데와 폭 */
export const RAIL = { left: -2.1, right: 2.2, half: 0.9, mid: 0.25, swing: 1.35, period: 8 };
/** 막대의 자리와 속도. 앞 절반은 오른쪽으로, 뒤 절반은 왼쪽으로 간다 */
export function railTrip(t: number): { x: number; v: number } {
  const w = (2 * Math.PI) / RAIL.period;
  return { x: RAIL.mid - RAIL.swing * Math.cos(w * t), v: RAIL.swing * w * Math.sin(w * t) };
}
/** 자속밀도가 위(up=1)나 아래(−1)로 1일 때. emf 는 막대 속에서 앞(+z) 방향이 +, 저항은 1, 길이는 두 레일의 사이 */
export function railState(t: number, up: 1 | -1, closed: boolean) {
  const { x, v } = railTrip(t);
  const B: Vec = [0, up, 0];
  const l = 2 * RAIL.half;
  const emf = dot(cross([v, 0, 0], B), [0, 0, l]);
  const i = closed ? emf : 0;
  const force = cross([0, 0, i * l], B)[0]; // 막대의 전류 i l 이 받는 힘(x 방향)
  return { x, v, emf, i, force, flux: up * l * (x - RAIL.left) };
}
/** 가장 빠를 때의 속도, 전류, 힘 */
export const RAIL_TOP = (() => { const s = railState(RAIL.period / 4, 1, true); return { v: s.v, i: s.i, force: Math.abs(s.force) }; })();

/** 자계(+x)와 theta 를 이루며 움직이는 도체. 도체는 화면에 직각이고 전계의 방향은 z */
export const cutShare = (theta: number) => cross([Math.cos((theta * Math.PI) / 180), Math.sin((theta * Math.PI) / 180), 0], [1, 0, 0])[2];

/** 자계(+x) 속에서 z 축으로 도는 네모 코일. a 는 면의 수직 방향과 자계 사이의 각(rad) */
export const SPIN = { half: 0.85, len: 2, period: 8 };
/** 시각 t 의 각. speed 는 시계 한 바퀴에 도는 횟수 */
export const angleAt = (t: number, speed: number) => (2 * Math.PI * speed * t) / SPIN.period;
export function spinCoil(a: number) {
  const normal: Vec = [Math.cos(a), Math.sin(a), 0];
  const side: Vec = [-SPIN.half * Math.sin(a), SPIN.half * Math.cos(a), 0];
  const v = cross([0, 0, 1], side); // 각속도 1
  /** 한 변(side 에 있는)의 기전력. +z 가 + 이고, 이것은 normal 에 오른손을 맞춘 방향이다 */
  const emfOfSide = cross(v, [1, 0, 0])[2] * SPIN.len;
  return { normal, side, v, emfOfSide, emf: 2 * emfOfSide, flux: normal[0] * 2 * SPIN.half * SPIN.len };
}

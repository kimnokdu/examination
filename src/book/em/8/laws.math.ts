/** 맥스웰 방정식 네 줄의 그림에 쓰는 장과, 변하는 자속 둘레의 전압. 좌표는 화면의 (x 오른쪽, y 위, z 앞) */
import { add, loopPath, pathField, times, type Vec } from '../5/current.math';
import { ringWay } from './displacement.math';

/** y 축을 따라 선 막대자석: 반지름, 길이의 절반. 위가 N극 */
export const MAGNET = { r: 0.34, half: 0.85 };
const LOOPS = 16;
const ring = loopPath(MAGNET.r, 32);
/** 자석의 B. 길이 방향으로 고르게 자화된 자석은 옆면을 도는 전류 고리를 쌓은 것과 같은 B 를 만든다 */
export function magnetB(p: Vec): Vec {
  let sum: Vec = [0, 0, 0];
  for (let i = 0; i < LOOPS; i++) sum = add(sum, pathField(1, ring, [p[0], p[1] - MAGNET.half * ((2 * i + 1) / LOOPS - 1), p[2]]));
  return times(sum, 1 / LOOPS);
}
/** 자석의 한쪽 끝을 감싼 공 모양 면. k = 1 이면 위쪽(N극) */
export const BALL = 0.78;
export const ballAt = (k: number): Vec => [0, k * MAGNET.half, 0];

/** B 가 위로 늘어날 때(k = 1) 둘레에 생기는 E: 오른손의 반대쪽 */
export const madeE = (k: number, at: Vec): Vec => times(ringWay(at), -k);
/** 전류가 위로 흐르거나 D 가 위로 늘어날 때(k = 1) 둘레에 생기는 H: 오른손 쪽 */
export const madeH = (k: number, at: Vec): Vec => times(ringWay(at), k);

/** 변하는 자속을 둘러싼 고리: 기전력 [V] 과 두 저항의 합 [Ω]. 유도전류는 시계 쪽으로 돈다 */
export const LOOP = { emf: 12, ohm: 12 };
/** 왼쪽 저항이 r1 일 때 전류와, 두 전압계가 읽는 A 의 전위차(B 를 기준으로) */
export function meters(r1: number, changing = true) {
  const i = changing ? LOOP.emf / LOOP.ohm : 0;
  return { i, r2: LOOP.ohm - r1, left: -i * r1 + 0, right: i * (LOOP.ohm - r1) };
}

/** 전원 V0 에 R 과 L 을 이은 회로. t 는 시정수의 배수 */
export const V0 = 10;
export const ohmic = (t: number) => V0 * (1 - Math.exp(-t));
/** 화면에 적는 값. 하나를 반올림하고 나머지는 빼서 적어 합이 늘 V0 다 */
export function split(t: number) { const a = Math.round(ohmic(t) * 10) / 10; return { ri: a.toFixed(1), flux: (V0 - a).toFixed(1) }; }

/** 자계 속의 전류와 전하가 받는 힘. 좌표는 화면의 (x 오른쪽, y 위, z 앞) */
import { cross, times, wireField, type Vec } from './current.math';

export const MU0 = 4e-7 * Math.PI;
const RAD = Math.PI / 180;

/** 자속밀도는 +x. 전류는 자계와 theta 를 이루고 앞(+1)이나 뒤(−1)로 기운다. 크기가 1 인 전류의 방향 */
export const wireWay = (theta: number, side: 1 | -1): Vec => [Math.cos(theta * RAD), 0, side * Math.sin(theta * RAD)];
/** I l × B 를 BIl 로 나눈 값 */
export const wireForce = (theta: number, side: 1 | -1): Vec => cross(wireWay(theta, side), [1, 0, 0]);

/** 나란한 두 도선(축은 y, 왼쪽은 위로 흐른다). 오른쪽 도선이 있는 자리의 자속밀도와 1 m 가 받는 힘 */
export function pairForce(I1: number, I2: number, d: number) {
  const B = times(wireField(I1, [d, 0, 0]), MU0);
  const onRight = cross([0, I2, 0], B);
  const onLeft = cross([0, I1, 0], times(wireField(I2, [-d, 0, 0]), MU0));
  return { B, onRight, onLeft };
}

/** 자속밀도 +x 속에서 도는 전하. 반지름과 주기는 그림의 눈금 */
export const SPIRAL = { period: 4, radius: 0.8 };
/** 빠르기는 자계와의 각에 관계없이 같다 */
export const SPEED = (2 * Math.PI * SPIRAL.radius) / SPIRAL.period;
/** 처음 자리는 8초 동안 간 길의 가운데가 원점이 되게 잡는다 */
export function spiral(t: number, angle: number, sign: 1 | -1): { at: Vec; v: Vec; force: Vec } {
  const w = (2 * Math.PI) / SPIRAL.period;
  const [along, r] = [SPEED * Math.cos(angle * RAD), SPIRAL.radius * Math.sin(angle * RAD)];
  const at: Vec = [along * (t - 4), r * Math.sin(w * t), sign * r * Math.cos(w * t)];
  const v: Vec = [along, r * w * Math.cos(w * t), -sign * r * w * Math.sin(w * t)];
  return { at, v, force: times(cross(v, [1, 0, 0]), sign) };
}

/** 그림에 담기는 때 [처음, 길이]. 길게는 두 바퀴(8초)이고, 자계와 나란해 빨리 나아가면 x 가 ±reach 를 벗어나기 전까지만 */
export function shown(angle: number, reach = 2.7): [number, number] {
  const along = SPEED * Math.cos(angle * RAD);
  const half = Math.min(4, along > 1e-9 ? reach / along : 4);
  return [4 - half, 2 * half];
}
/** 시계 t 에서의 때. 그림을 벗어나면 처음 자리에서 다시 들어온다 */
export const nowOf = (t: number, angle: number) => { const [from, span] = shown(angle); return from + ((t % 8) % span); };

/** 홀 효과: 전류는 +x, 자속밀도는 −z(뒤로). 전하 q 가 받는 자계의 힘의 방향 */
export const hallPush = (sign: 1 | -1): Vec => times(cross([sign, 0, 0], [0, 0, -1]), sign);

/** 핀치: 전류 I 가 고르게 흐르는 반지름 a 의 기둥, 축에서 r 인 곳이 1 m³ 에 받는 힘(안쪽이 +) */
export const squeeze = (I: number, a: number, r: number) => { const J = I / (Math.PI * a * a); return (MU0 * J * J * r) / 2; };
export const pressure = (I: number, a: number) => (MU0 * I * I) / (4 * Math.PI ** 2 * a * a);
/** 그림의 이야기: 한 바퀴의 자리 q 에서 가는 목의 반지름(처음이 1). null 이면 끊겨서 다시 차오르는 때 */
export function neck(q: number): number | null {
  return q < 0.65 ? 1 - 0.7 * (q / 0.65) ** 1.6 : null;
}

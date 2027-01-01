import { inducedEmf, TAU } from './dc-emf.math';

/** 그림의 전기자는 4극이고 한 코일은 슬롯 네 칸을 건넌다 */
export const POLES = 4;
export const SPAN = 4;
/** 자극이 극간격에서 차지하는 몫 */
export const POLE_ARC = .7;

export function winding(wave: boolean) {
  const count = wave ? 17 : 16;
  const step = wave ? (count - 1) / 2 : 1;
  const order = Array.from({ length: count + 1 }, (_, i) => i * step % count);
  const angle = (slot: number) => Math.PI / 2 + slot * TAU / count;
  const point = (slot: number, r: number, z: number): [number, number, number] =>
    [r * Math.cos(angle(slot)), r * Math.sin(angle(slot)), z];
  const coil = (i: number) => [
    point(i, .8, 1.65), point(i, 1.6, 1), point(i, 1.6, -1),
    point(i + SPAN / 2, 1.49, -1.56), point(i + SPAN, 1.38, -1),
    point(i + SPAN, 1.38, 1), point(i + step, .8, 1.65),
  ];
  return { count, step, order, angle, point, coil };
}

/** k번째 자극의 한가운데(슬롯 눈금). 0번 N극은 첫째 슬롯을 마주 보고 N과 S가 번갈아 온다 */
export const poleAt = (count: number, k: number) => k * count / POLES;

export function paths(p: number, wave: boolean) {
  const a = wave ? 2 : p;
  return { a, series: 480 / a, current: 120 / a, voltage: inducedEmf(p, 480, .02, 900, a) };
}

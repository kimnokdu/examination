import { inducedEmf, TAU } from './dc-emf.math';

export function winding(wave: boolean) {
  const count = wave ? 17 : 16;
  const step = wave ? (count - 1) / 2 : 1;
  const order = Array.from({ length: count + 1 }, (_, i) => i * step % count);
  const point = (slot: number, r: number, z: number): [number, number, number] => {
    const theta = Math.PI / 2 + slot * TAU / count;
    return [r * Math.cos(theta), r * Math.sin(theta), z];
  };
  const coil = (i: number) => [
    point(i, .8, 1.65), point(i, 1.6, 1), point(i, 1.6, -1),
    point(i + 2, 1.49, -1.56), point(i + 4, 1.38, -1),
    point(i + 4, 1.38, 1), point(i + step, .8, 1.65),
  ];
  return { count, order, point, coil };
}

export function paths(p: number, wave: boolean) {
  const a = wave ? 2 : p;
  return { a, series: 480 / a, current: 120 / a, voltage: inducedEmf(p, 480, .02, 900, a) };
}

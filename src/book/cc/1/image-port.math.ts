import { capacitorZ, inductorZ, parallelZ, resistorZ, seriesZ } from './impedance.math';

// 직렬 8 Ω 뒤에 병렬 9 Ω
export function termination(mode: string) {
  const a = 1 + 8 / 9;
  const z1 = Math.sqrt(a * 8 * 9);
  const z2 = z1 / a;
  const repeat = 4 + Math.sqrt(16 + 72);
  const reverse = mode === 'back';
  const load = reverse ? z1 : mode === 'image' ? z2 : repeat;
  const input = reverse ? (9 * (8 + load)) / (17 + load) : 8 + (9 * load) / (9 + load);
  return { input, load, reverse };
}

// L = C = 1 (SI)
export function reactance(w: number, series: boolean) {
  if (w === 0) return series ? -Infinity : 0;
  if (!series && w === 1) return Infinity;
  const l = inductorZ(w, 1),
    c = capacitorZ(w, 1);
  return (series ? seriesZ(l, c) : parallelZ(l, c)).im;
}

export function balanced(w: number) {
  const r = resistorZ(10),
    l = inductorZ(w, 0.1),
    c = capacitorZ(w, 0.001);
  return { xl: l.im, xc: c.im, z: parallelZ(seriesZ(r, l), seriesZ(r, c)) };
}

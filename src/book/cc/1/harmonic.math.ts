import { inductorZ, capacitorZ } from './impedance.math';
import { shapeValue } from './waveform.math';

export function partial(x: number, count: number) {
  let sum = 0;
  for (let n = 1; n < 2 * count; n += 2) sum += (4 * Math.sin(2 * Math.PI * n * x)) / (Math.PI * n);
  return sum;
}
export const terms = (phase: number) => 1 + Math.min(9, Math.floor(10 * phase));
export const samplePath = (f: (q: number) => number) =>
  Array.from({ length: 401 }, (_, i) => (i ? 'L' : 'M') + (30 + 0.75 * i) + ' ' + (100 - 60 * f(i / 400))).join(' ');
export const original = (x: number, wave = '반파') =>
  wave === '코사인' ? Math.cos(2 * Math.PI * x) : shapeValue(wave === '반파' ? 'half' : 'sine', x);
export function compared(x: number, mode: string, wave = '반파') {
  if (mode === '짝함수') return original(-x, wave);
  if (mode === '홀함수') return -original(-x, wave);
  return -original(x + 0.5, wave);
}
export const reactances = (n: number) => [inductorZ(n, 3).im, -capacitorZ(n, 1 / 3).im];

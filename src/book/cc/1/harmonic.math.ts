import { capacitorZ, inductorZ, resistorZ, seriesZ } from './impedance.math';
import { magnitude } from './complex.math';
import { shapeValue } from './waveform.math';

/** 높이 1인 구형파의 n차 사인항. x 는 한 주기를 0~1 로 본 자리 */
export const term = (x: number, n: number) => (4 * Math.sin(2 * Math.PI * n * x)) / (Math.PI * n);
export function partial(x: number, count: number) {
  let sum = 0;
  for (let n = 1; n < 2 * count; n += 2) sum += term(x, n);
  return sum;
}
export const terms = (phase: number) => 1 + Math.min(9, Math.floor(10 * phase));
export const samplePath = (f: (q: number) => number) =>
  Array.from({ length: 401 }, (_, i) => (i ? 'L' : 'M') + (30 + 0.75 * i) + ' ' + (100 - 60 * f(i / 400))).join(' ');
export const original = (x: number, wave = '반파 정류') => {
  if (wave === '코사인') return Math.cos(2 * Math.PI * x);
  if (wave === '사인+2차') return Math.sin(2 * Math.PI * x) + Math.sin(4 * Math.PI * x) / 2;
  return shapeValue(wave === '반파 정류' ? 'half' : 'sine', x);
};
export function compared(x: number, mode: string, wave = '반파 정류') {
  if (mode === '짝함수') return original(-x, wave);
  if (mode === '홀함수') return -original(-x, wave);
  return -original(x + 0.5, wave);
}

/** 차수별 리액턴스 그림의 직렬회로: 기본파에서 R 2 Ω, 코일 1 Ω, 콘덴서 9 Ω */
const [R, XL, XC] = [2, 1, 9];
export function orderZ(n: number) {
  const [l, c] = [inductorZ(n, XL), capacitorZ(n, 1 / XC)];
  return { xl: l.im, xc: -c.im, x: l.im + c.im, z: magnitude(seriesZ(resistorZ(R), l, c)) };
}

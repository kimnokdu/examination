/** R, L, C 의 임피던스, 직렬·병렬 합성, 공진과 선택도 */
import { addC, complex, divC, magnitude, type Complex } from './complex.math';

export const angularFrequency = (f: number) => 2 * Math.PI * f;
export const resistorZ = (r: number) => complex(r);
export const inductorZ = (w: number, l: number) => complex(0, w * l);
export const capacitorZ = (w: number, c: number) => complex(0, -1 / (w * c));
export const seriesZ = (...z: Complex[]) => z.reduce(addC, complex(0));
export const admittanceOf = (z: Complex) => divC(complex(1), z);
export const parallelZ = (...z: Complex[]) => divC(complex(1), z.map(admittanceOf).reduce(addC, complex(0)));

export const resonantFrequency = (l: number, c: number) => 1 / (2 * Math.PI * Math.sqrt(l * c));
export type Connection = 'series' | 'parallel';
/** 직렬 Q = √(L/C)/R, 병렬(R·L·C 병렬) Q = R√(C/L) */
export const selectivity = (kind: Connection, r: number, l: number, c: number) => (kind === 'series' ? Math.sqrt(l / c) / r : r * Math.sqrt(c / l));
/** 전압 V 를 걸었을 때 전원 전류의 크기 */
export function sourceCurrent(kind: Connection, v: number, f: number, r: number, l: number, c: number) {
  const w = angularFrequency(f);
  const parts = [resistorZ(r), inductorZ(w, l), capacitorZ(w, c)];
  return v / magnitude(kind === 'series' ? seriesZ(...parts) : parallelZ(...parts));
}
/** 직렬이면 전류가 공진값의 1/√2, 병렬이면 √2배가 되는 두 주파수 */
export function halfPowerFrequencies(kind: Connection, r: number, l: number, c: number) {
  const f0 = resonantFrequency(l, c);
  const k = 1 / (2 * selectivity(kind, r, l, c));
  const root = Math.sqrt(1 + k * k);
  return { low: f0 * (root - k), high: f0 * (root + k), width: 2 * k * f0 };
}

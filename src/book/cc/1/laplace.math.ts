/** 라플라스 변환의 그림과 예제가 쓰는 셈. t 는 0 이상만 다룬다 */

/** 그림에서 고르는 꼴. 감쇠 a 를 주면 e^{−at} 를 곱한다 */
export type Base = 'step' | 'ramp' | 'sin' | 'cos';
export interface Signal { base: Base; a: number; w: number }

export function value({ base, a, w }: Signal, t: number): number {
  const shape = base === 'step' ? 1 : base === 'ramp' ? t : base === 'sin' ? Math.sin(w * t) : Math.cos(w * t);
  return Math.exp(-a * t) * shape;
}

/** 실수 s 에서의 F(s). 복소 이동: a = 0 의 식에서 s 를 s + a 로 바꾼다 */
export function transform({ base, a, w }: Signal, s: number): number {
  const p = s + a;
  if (base === 'step') return 1 / p;
  if (base === 'ramp') return 1 / (p * p);
  return (base === 'sin' ? w : p) / (p * p + w * w);
}

export interface Pole { re: number; im: number; order: number }
export function poles({ base, a, w }: Signal): Pole[] {
  const re = a === 0 ? 0 : -a;
  if (base === 'step') return [{ re, im: 0, order: 1 }];
  if (base === 'ramp') return [{ re, im: 0, order: 2 }];
  return [{ re, im: w, order: 1 }, { re, im: -w, order: 1 }];
}

/** 심프슨 공식으로 0 부터 T 까지의 ∫ f(t) e^{−st} dt */
export function areaUpTo(f: (t: number) => number, s: number, T: number, n = 2000): number {
  if (T <= 0) return 0;
  const h = T / n;
  const g = (t: number) => f(t) * Math.exp(-s * t);
  let sum = g(0) + g(T);
  for (let i = 1; i < n; i++) sum += g(i * h) * (i % 2 ? 4 : 2);
  return (sum * h) / 3;
}

/** 최종값 정리를 견주는 네 보기. poles 는 sF(s) 의 극점 */
export type FinalCase = 'settle' | 'ring' | 'swing' | 'grow';
export interface Final {
  tex: string;
  F: (s: number) => number;
  f: (t: number) => number;
  poles: readonly (readonly [number, number])[];
  /** lim_{s→0} sF(s) */
  limit: number;
}
const R3 = Math.sqrt(3);
export const FINALS: Record<FinalCase, Final> = {
  settle: {
    tex: '\\dfrac{5}{s(s+2)}', F: (s) => 5 / (s * (s + 2)), f: (t) => 2.5 * (1 - Math.exp(-2 * t)),
    poles: [[-2, 0]], limit: 2.5,
  },
  ring: {
    tex: '\\dfrac{8}{s(s^2+2s+4)}', F: (s) => 8 / (s * (s * s + 2 * s + 4)),
    f: (t) => 2 - 2 * Math.exp(-t) * (Math.cos(R3 * t) + Math.sin(R3 * t) / R3),
    poles: [[-1, R3], [-1, -R3]], limit: 2,
  },
  swing: {
    tex: '\\dfrac{3}{s^2+9}', F: (s) => 3 / (s * s + 9), f: (t) => Math.sin(3 * t),
    poles: [[0, 3], [0, -3]], limit: 0,
  },
  grow: {
    tex: '\\dfrac{1}{s(s-1)}', F: (s) => 1 / (s * (s - 1)), f: (t) => Math.exp(t) - 1,
    poles: [[1, 0]], limit: -1,
  },
};
/** sF(s) 의 극점이 모두 왼쪽 반평면에 있어야 정리를 쓸 수 있다 */
export const usable = (c: Final) => c.poles.every(([re]) => re < 0);

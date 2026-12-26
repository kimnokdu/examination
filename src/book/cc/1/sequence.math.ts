/** 대칭좌표법의 셈 */
import { complex, divC, fromPolar, magnitude, mulC, type Complex } from './complex.math';
import { sum } from './three-phase.math';

/** 벡터 연산자 a = 1∠120° 와 a² */
export const A = fromPolar(1, 120);
export const A2 = fromPolar(1, 240);
const ONE = complex(1);
const third = (z: Complex): Complex => ({ re: z.re / 3, im: z.im / 3 });
export type Three = readonly [Complex, Complex, Complex];

/** a·b·c상에 곱하는 연산자: [영상, 정상, 역상] */
export const PICK: readonly Three[] = [[ONE, ONE, ONE], [ONE, A, A2], [ONE, A2, A]];
/** (V_a, V_b, V_c) → (V_0, V_1, V_2) */
export const split = (v: Three) => [0, 1, 2].map((s) => third(sum(...v.map((x, k) => mulC(PICK[s][k], x))))) as [Complex, Complex, Complex];
/** k상(0=a)에 든 세 대칭분: V_0, V_1, V_2 에 곱하는 연산자 */
export const PUT: readonly Three[] = [[ONE, ONE, ONE], [ONE, A2, A], [ONE, A, A2]];
export const parts = (s: Three, k: number) => s.map((x, j) => mulC(PUT[k][j], x)) as [Complex, Complex, Complex];
export const join = (s: Three) => [0, 1, 2].map((k) => sum(...parts(s, k))) as [Complex, Complex, Complex];
/** 불평형률 = |V_2| / |V_1| */
export const unbalance = (v: Three) => { const [, v1, v2] = split(v); return magnitude(v2) / magnitude(v1); };

export type CaseName = 'even' | 'lost' | 'skew' | 'swap';
export const CASES: readonly { value: CaseName; label: string }[] = [
  { value: 'even', label: '평형' }, { value: 'lost', label: 'a상 0' }, { value: 'skew', label: '제각각' }, { value: 'swap', label: 'b·c 바뀜' },
];
export const VOLTS: Record<CaseName, Three> = {
  even: [fromPolar(100, 0), fromPolar(100, -120), fromPolar(100, 120)],
  lost: [complex(0), fromPolar(100, -120), fromPolar(100, 120)],
  skew: [fromPolar(100, 0), fromPolar(80, -120), fromPolar(100, 30)],
  swap: [fromPolar(100, 0), fromPolar(100, 120), fromPolar(100, -120)],
};

/** a상 1선 지락(고장 임피던스 0)의 영상전류와 지락전류. 임피던스는 복소수 */
export function groundFault(e: number, z0: Complex, z1: Complex, z2: Complex) {
  const i0 = divC(complex(e), sum(z0, z1, z2));
  return { i0, ig: { re: 3 * i0.re, im: 3 * i0.im } };
}

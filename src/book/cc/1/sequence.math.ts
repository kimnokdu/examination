/** 대칭좌표법의 셈 */
import { abs, type C } from '../../mc/4/connection.math';
import { add, mul, polar } from './three-phase.math';

/** 벡터 연산자 a = 1∠120° 와 a² */
export const A: C = polar(1, 120);
export const A2: C = polar(1, 240);
const ONE: C = [1, 0];
const third = (z: C): C => [z[0] / 3, z[1] / 3];
export type Three = readonly [C, C, C];

/** a·b·c상에 곱하는 연산자: [영상, 정상, 역상] */
export const PICK: readonly Three[] = [[ONE, ONE, ONE], [ONE, A, A2], [ONE, A2, A]];
/** (V_a, V_b, V_c) → (V_0, V_1, V_2) */
export const split = (v: Three): [C, C, C] => [0, 1, 2].map((s) => third(add(...v.map((x, k) => mul(PICK[s][k], x))))) as [C, C, C];
/** k상(0=a)에 든 세 대칭분: V_0, V_1, V_2 에 곱하는 연산자 */
export const PUT: readonly Three[] = [[ONE, ONE, ONE], [ONE, A2, A], [ONE, A, A2]];
export const parts = (s: Three, k: number): [C, C, C] => s.map((x, j) => mul(PUT[k][j], x)) as [C, C, C];
export const join = (s: Three): [C, C, C] => [0, 1, 2].map((k) => add(...parts(s, k))) as [C, C, C];
/** 불평형률 = |V_2| / |V_1| */
export const unbalance = (v: Three) => { const [, v1, v2] = split(v); return abs(v2) / abs(v1); };

export type CaseName = 'even' | 'lost' | 'skew' | 'swap';
export const CASES: readonly { value: CaseName; label: string }[] = [
  { value: 'even', label: '평형' }, { value: 'lost', label: 'a상 0' }, { value: 'skew', label: '제각각' }, { value: 'swap', label: 'b·c 바뀜' },
];
export const VOLTS: Record<CaseName, Three> = {
  even: [polar(100, 0), polar(100, -120), polar(100, 120)],
  lost: [[0, 0], polar(100, -120), polar(100, 120)],
  skew: [polar(100, 0), polar(60, -90), polar(80, 150)],
  swap: [polar(100, 0), polar(100, 120), polar(100, -120)],
};

/** a상 1선 지락(고장 임피던스 0)의 영상전류와 지락전류. 임피던스는 복소수 */
export function groundFault(e: number, z0: C, z1: C, z2: C) {
  const z = add(z0, z1, z2);
  const d = z[0] * z[0] + z[1] * z[1];
  const i0: C = [(e * z[0]) / d, (-e * z[1]) / d];
  return { i0, ig: [3 * i0[0], 3 * i0[1]] as C };
}

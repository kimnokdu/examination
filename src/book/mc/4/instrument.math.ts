import { CLOSED_FLUX, DRIVE } from '../../pw/6/relay.math';

const RAD = Math.PI / 180;
export type C = readonly [number, number];
export const polar = (r: number, deg: number): C => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
export const add = (...zs: C[]): C => [zs.reduce((s, z) => s + z[0], 0), zs.reduce((s, z) => s + z[1], 0)];
export const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const size = (z: C) => Math.hypot(z[0], z[1]);

/* CT 의 2차를 열었을 때. 기자력은 철심을 포화시키는 기자력을 1로, 자속은 포화 자속을 1로 잡는다 */

/** 저항 부담에서는 자속이 1차 전류보다 거의 90° 뒤진다. 여자분과 2차분이 직각이고 그 합이 1차분이다 */
const LAG = Math.acos(CLOSED_FLUX / DRIVE);
export interface CoreState { first: number; second: number; net: number; flux: number; volt: number }
/** 위상 a(rad)에서 1차와 2차의 기자력, 그 합, 자속, 2차 전압(자속의 기울기) */
export function ctCore(a: number, open: boolean): CoreState {
  const first = DRIVE * Math.sin(a);
  if (open) return { first, second: 0, net: first, flux: Math.tanh(first), volt: (DRIVE * Math.cos(a)) / Math.cosh(first) ** 2 };
  const net = CLOSED_FLUX * Math.sin(a - LAG);
  return { first, second: net - first, net, flux: net, volt: CLOSED_FLUX * Math.cos(a - LAG) };
}

/* CT 두 대의 접속. 선전류 1, a상을 0° 로 둔다 */

export type Join = 'sum' | 'cross';
/** 전류계에 흐르는 전류(CT 2차 전류의 배수). 가동접속은 I_a + I_c, 교차접속은 I_a - I_c */
export const meterPhasor = (join: Join): C => (join === 'sum' ? add(polar(1, 0), polar(1, 120)) : sub(polar(1, 0), polar(1, 120)));
/** 전류계의 지시에서 1차 선전류로 */
export const lineCurrent = (reading: number, ratio: number, join: Join) => (reading * ratio) / size(meterPhasor(join));

/* ZCT: 세 선전류와 그 합 */

export type Zero = 'balanced' | 'uneven' | 'ground';
export const LEAK = 0.5;
export function lineCurrents(s: Zero): [C, C, C] {
  const a = polar(1, 0);
  if (s === 'uneven') { const b = polar(0.7, -140); return [a, b, sub([0, 0], add(a, b))]; }
  return [s === 'ground' ? polar(1 + LEAK, 0) : a, polar(1, -120), polar(1, 120)];
}

/* GPT: 비접지 계통. 상전압 1 */

export type Fault = 'none' | 'a' | 'b' | 'c';
export const PHASES = ['a', 'b', 'c'] as const;
export const EMF: Record<(typeof PHASES)[number], C> = { a: polar(1, 90), b: polar(1, -30), c: polar(1, 210) };
/** 대지 전위가 놓이는 자리. 완전 지락이면 그 상의 전위와 같아진다 */
export const earth = (f: Fault): C => (f === 'none' ? [0, 0] : EMF[f]);
export const toEarth = (f: Fault): [C, C, C] => [sub(EMF.a, earth(f)), sub(EMF.b, earth(f)), sub(EMF.c, earth(f))];
/** GPT 2차와 3차 권선의 정격: 110/√3 V */
export const RATED = 110 / Math.sqrt(3);

/** 평형 3상(과 대칭 n상)의 셈. 페이저는 [실수, 허수]이고 크기는 실효값, 각은 도(반시계가 +)다 */
import { instantPower, complexPower } from './ac-power.math';
import { addC, angleDeg, complex, fromPolar, magnitude, type Complex } from './complex.math';

export const sum = (...z: Complex[]) => z.reduce(addC, complex(0));
export const subC = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });

export type Seq = 'abc' | 'acb';
/** 대칭 n상의 상전압. 상순 abc 는 다음 상이 360/n 도씩 뒤진다 */
export const phases = (n: number, vp = 1, seq: Seq = 'abc'): Complex[] => Array.from({ length: n }, (_, k) => fromPolar(vp, ((seq === 'abc' ? -k : k) * 360) / n));
/** 성형 결선의 선간전압(a − b) ÷ 상전압. 크기와 앞선 각 */
export function lineRatio(n: number, seq: Seq = 'abc') {
  const [a, b] = phases(n, 1, seq);
  const d = subC(a, b);
  return { size: magnitude(d), lead: angleDeg(d) };
}
/** 대칭 n상의 유효전력을 선간전압과 선전류(성형)로 */
export const nPhasePower = (n: number, vl: number, il: number, theta: number) => (n / (2 * Math.sin(Math.PI / n))) * vl * il * Math.cos((theta * Math.PI) / 180);

/** Δ 부하의 전류. V_ab 가 0도, 부하의 각이 theta, 상전류의 크기가 ip (상순 abc) */
export function deltaCurrents(theta: number, ip = 1) {
  const ab = fromPolar(ip, -theta);
  const ca = fromPolar(ip, -theta + 120);
  return { ab, ca, a: subC(ab, ca) };
}

/** 각 상의 순시전력. 상전압 vp, 상전류 ip (실효값), 부하의 각 theta, wt 는 라디안 */
export const powers = (vp: number, ip: number, theta: number, wt: number) =>
  [0, 1, 2].map((k) => instantPower(vp, ip, theta, wt - (k * 2 * Math.PI) / 3).total);

/** Δ(R_ab, R_bc, R_ca)를 같은 단자의 Y(R_a, R_b, R_c)로 */
export function wye(ab: number, bc: number, ca: number) {
  const s = ab + bc + ca;
  return { a: (ab * ca) / s, b: (ab * bc) / s, c: (bc * ca) / s };
}

/** Y(R_a, R_b, R_c)를 같은 단자의 Δ(R_ab, R_bc, R_ca)로 */
export function delta(a: number, b: number, c: number) {
  const n = a * b + b * c + c * a;
  return { ab: n / c, bc: n / a, ca: n / b };
}

/**
 * 2전력계법. 전류코일은 a선과 b선, 전압코일의 다른 끝은 c선(상순 abc).
 * 전력계의 지시는 전압과 전류의 켤레를 곱한 것의 실수부다.
 */
export function twoMeters(vl: number, il: number, theta: number) {
  const [a, b, c] = phases(3, vl / Math.sqrt(3));
  const [ia, ib] = [fromPolar(il, -theta), fromPolar(il, -theta - 120)];
  const w1 = complexPower(subC(a, c), ia).re;
  const w2 = complexPower(subC(b, c), ib).re;
  return { w1, w2 };
}

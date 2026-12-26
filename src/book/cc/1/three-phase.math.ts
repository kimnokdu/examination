/** 평형 3상(과 대칭 n상)의 셈. 페이저는 [실수, 허수]이고 크기는 실효값, 각은 도(반시계가 +)다 */
import { abs, rot, sub, type C } from '../../mc/4/connection.math';

export const polar = (r: number, deg: number): C => rot([r, 0], deg);
export const add = (...z: C[]): C => z.reduce<C>((s, v) => [s[0] + v[0], s[1] + v[1]], [0, 0]);
export const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const conj = (a: C): C => [a[0], -a[1]];

export type Seq = 'abc' | 'acb';
/** 대칭 n상의 상전압. 상순 abc 는 다음 상이 360/n 도씩 뒤진다 */
export const phases = (n: number, vp = 1, seq: Seq = 'abc'): C[] => Array.from({ length: n }, (_, k) => polar(vp, ((seq === 'abc' ? -k : k) * 360) / n));
/** 성형 결선의 선간전압(a − b) ÷ 상전압. 크기와 앞선 각 */
export function lineRatio(n: number, seq: Seq = 'abc') {
  const [a, b] = phases(n, 1, seq);
  const d = sub(a, b);
  return { size: abs(d), lead: (Math.atan2(d[1], d[0]) * 180) / Math.PI };
}

/** Δ 부하의 전류. V_ab 가 0도, 부하의 각이 theta, 상전류의 크기가 ip (상순 abc) */
export function deltaCurrents(theta: number, ip = 1) {
  const ab = polar(ip, -theta);
  const ca = polar(ip, -theta + 120);
  return { ab, ca, a: sub(ab, ca) };
}

/** 각 상의 순시전력. 상전압 vp, 상전류 ip (실효값), 부하의 각 theta, wt 는 라디안 */
export function powers(vp: number, ip: number, theta: number, wt: number) {
  const t = (theta * Math.PI) / 180;
  return [0, 1, 2].map((k) => {
    const x = wt - (k * 2 * Math.PI) / 3;
    return 2 * vp * ip * Math.sin(x) * Math.sin(x - t);
  });
}

/** Δ(R_ab, R_bc, R_ca)를 같은 단자의 Y(R_a, R_b, R_c)로 */
export function wye(ab: number, bc: number, ca: number) {
  const s = ab + bc + ca;
  return { a: (ab * ca) / s, b: (ab * bc) / s, c: (bc * ca) / s };
}

/**
 * 2전력계법. 전류코일은 a선과 b선, 전압코일의 다른 끝은 c선(상순 abc).
 * 전력계의 지시는 전압과 전류의 켤레를 곱한 것의 실수부다.
 */
export function twoMeters(vl: number, il: number, theta: number) {
  const [a, b, c] = phases(3, vl / Math.sqrt(3));
  const [ia, ib] = [polar(il, -theta), polar(il, -theta - 120)];
  const w1 = mul(sub(a, c), conj(ia))[0];
  const w2 = mul(sub(b, c), conj(ib))[0];
  return { w1, w2 };
}

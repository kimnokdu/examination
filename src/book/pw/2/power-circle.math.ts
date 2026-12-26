/**
 * 2-9 전력원선도의 셈. 전압은 선간전압 [kV], B 는 1선당 [Ω], 전력은 3상 [MW], [Mvar] 다.
 * 복소전력 S = P + jQ 는 지상이 +. 수전단은 선로에서 부하 쪽으로 나가는 값, 송전단은 선로로 들어가는 값이다.
 */
import { addC, angleDeg, complex, conjugate, divC, fromPolar, magnitude, mulC, type Complex } from '../../cc/1/complex.math';

export interface Circle { center: Complex; radius: number }
const ONE = complex(1);
const scale = (z: Complex, k: number): Complex => ({ re: z.re * k, im: z.im * k });

/** 수전단 원: 중심 −(A̅/B̅)V_r², 반지름 V_sV_r/|B| */
export const receivingCircle = (vs: number, vr: number, b: Complex, a: Complex = ONE): Circle => ({
  center: scale(divC(conjugate(a), conjugate(b)), -vr * vr), radius: (vs * vr) / magnitude(b),
});
/** 송전단 원: 중심 (D̅/B̅)V_s² */
export const sendingCircle = (vs: number, vr: number, b: Complex, d: Complex = ONE): Circle => ({
  center: scale(divC(conjugate(d), conjugate(b)), vs * vs), radius: (vs * vr) / magnitude(b),
});
/** 상차각 δ[°]의 운전점. 반지름의 방향은 수전단이 β − δ, 송전단이 β + δ + 180° */
export const receivingPoint = (c: Circle, b: Complex, delta: number) => addC(c.center, fromPolar(c.radius, angleDeg(b) - delta));
export const sendingPoint = (c: Circle, b: Complex, delta: number) => addC(c.center, fromPolar(c.radius, angleDeg(b) + delta + 180));

/** 저항을 무시하고 수전단 전력 P 를 보낼 때 선로가 수전단에 주는 무효전력(원의 윗부분). P 가 반지름보다 크면 없다 */
export function lineQ(c: Circle, p: number) {
  const dx = p - c.center.re;
  return Math.abs(dx) > c.radius ? NaN : c.center.im + Math.sqrt(c.radius * c.radius - dx * dx);
}
/** 지상 역률 pf 인 부하의 무효전력 */
export const loadQ = (p: number, pf: number) => p * Math.tan(Math.acos(pf));
/** 수전단에 달 조상설비의 용량. + 면 콘덴서(무효전력을 낸다), − 면 리액터(흡수한다) */
export const compensator = (c: Circle, p: number, pf: number) => loadQ(p, pf) - lineQ(c, p);

/** 회로를 바로 풀어 얻은 양 끝의 복소전력(시험용 검산과 손실에 쓴다). E_s = E_r + B·I (직렬 임피던스만) */
export function solve(vs: number, vr: number, z: Complex, delta: number) {
  const es = fromPolar(vs / Math.sqrt(3), delta);
  const er = complex(vr / Math.sqrt(3));
  const i = divC(addC(es, scale(er, -1)), z);
  return { s: scale(mulC(es, conjugate(i)), 3), r: scale(mulC(er, conjugate(i)), 3), i: magnitude(i) };
}

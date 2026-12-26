/**
 * 2-7 중거리 송전선로의 셈. 모두 한 상의 값이다. Z = 직렬 임피던스 전체 [Ω], Y = 병렬 어드미턴스 전체 [S].
 * E_s = A E_r + B I_r, I_s = C E_r + D I_r. I_s 는 선로로 들어가는 전류, I_r 는 선로에서 부하로 나가는 전류다.
 */
import { addC, complex, divC, mulC, type Complex } from '../../cc/1/complex.math';

export interface Abcd { A: Complex; B: Complex; C: Complex; D: Complex }
const ONE = complex(1);
const scale = (z: Complex, k: number): Complex => ({ re: z.re * k, im: z.im * k });
/** 1 + k·ZY */
const onePlus = (Z: Complex, Y: Complex, k: number) => addC(ONE, scale(mulC(Z, Y), k));

/** 직렬 Z/2, 가운데 병렬 Y, 직렬 Z/2 */
export function tCircuit(Z: Complex, Y: Complex): Abcd {
  const A = onePlus(Z, Y, 1 / 2);
  return { A, B: mulC(Z, onePlus(Z, Y, 1 / 4)), C: Y, D: A };
}
/** 병렬 Y/2, 직렬 Z, 병렬 Y/2 */
export function piCircuit(Z: Complex, Y: Complex): Abcd {
  const A = onePlus(Z, Y, 1 / 2);
  return { A, B: Z, C: mulC(Y, onePlus(Z, Y, 1 / 4)), D: A };
}
/** 고르게 퍼진 선로(2-8). cosh√(ZY) 와 sinh√(ZY)/√(ZY) 를 ZY 의 급수로 셈해 복소수의 제곱근이 필요 없다 */
export function distributed(Z: Complex, Y: Complex): Abcd {
  const w = mulC(Z, Y);
  let term = ONE;
  let cosh = ONE;
  let sinch = ONE;
  for (let n = 1; n <= 30; n++) {
    term = scale(mulC(term, w), 1 / ((2 * n - 1) * (2 * n)));
    cosh = addC(cosh, term);
    sinch = addC(sinch, scale(term, 1 / (2 * n + 1)));
  }
  return { A: cosh, B: mulC(Z, sinch), C: mulC(Y, sinch), D: cosh };
}
/** 송전단 쪽이 m, 그 뒤(수전단 쪽)에 n 을 이어 붙인다 */
export const cascade = (m: Abcd, n: Abcd): Abcd => ({
  A: addC(mulC(m.A, n.A), mulC(m.B, n.C)), B: addC(mulC(m.A, n.B), mulC(m.B, n.D)),
  C: addC(mulC(m.C, n.A), mulC(m.D, n.C)), D: addC(mulC(m.C, n.B), mulC(m.D, n.D)),
});
/** 직렬 임피던스 하나(변압기의 누설임피던스) */
export const series = (Z: Complex): Abcd => ({ A: ONE, B: Z, C: complex(0), D: ONE });
/** 같은 선로 2회선을 나란히(회선 사이의 결합은 무시) */
export const twin = (m: Abcd): Abcd => ({ A: m.A, B: scale(m.B, 1 / 2), C: scale(m.C, 2), D: m.D });
export const determinant = (m: Abcd) => addC(mulC(m.A, m.D), scale(mulC(m.B, m.C), -1));
/** 무부하(I_r = 0)에서 송전단 상전압 Es 일 때의 수전단 상전압과 송전단 전류 */
export function noLoad(m: Abcd, Es: Complex) {
  const Er = divC(Es, m.A);
  return { Er, Is: mulC(m.C, Er) };
}

/** 그림에 쓰는 선로: 특성임피던스 400 Ω, 전파속도 3×10⁵ km/s, 60 Hz. 저항과 누설은 뺀다 */
export const OMEGA = 2 * Math.PI * 60;
export const LINE = { L: 400 / 3e5, C: 1 / (400 * 3e5) };
/** 그림에 적는 1 km의 값: X [Ω], B [μS]. 이 자릿수로 곱해도 화면의 Z, Y 와 같아야 한다 */
export const PER_KM = { x: '0.50265', b: '3.1416' };
/** 길이 l [km] 의 Z = jωLl, Y = jωCl */
export const totals = (l: number) => ({ Z: complex(0, OMEGA * LINE.L * l), Y: complex(0, OMEGA * LINE.C * l) });

export type Model = 'real' | 'pi' | 't';
/** 그림에서 '실제'를 나타내는 콘덴서의 수 */
export const PARTS = 6;
/**
 * 무부하 선로에서 병렬 콘덴서가 놓인 자리(송전단 0, 수전단 1)와 몫.
 * 충전전류가 작아 선로를 따라 전압이 거의 같다고 본 어림이다.
 */
export function shunts(model: Model): { at: number; share: number }[] {
  if (model === 'pi') return [{ at: 0, share: 0.5 }, { at: 1, share: 0.5 }];
  if (model === 't') return [{ at: 0.5, share: 1 }];
  return Array.from({ length: PARTS }, (_, i) => ({ at: (i + 0.5) / PARTS, share: 1 / PARTS }));
}
/** 자리 x 를 지나는 직렬 쪽 충전전류(전체를 1). 그 앞(수전단 쪽)에 남은 콘덴서의 몫이다 */
export const lineCurrent = (model: Model, x: number) => shunts(model).reduce((s, c) => s + (c.at > x ? c.share : 0), 0);

/** 6-5의 전자석: ㄷ자 철심과 철편 사이에 공극이 둘. 누설과 가장자리 퍼짐은 무시하고 철의 투자율은 일정하다 */
export const MU0 = 4e-7 * Math.PI;
export const EM = { N: 500, lc: 0.4, S: 4e-4, muS: 1000, g0: 0.5, g1: 3 };

/** 전류 I [A], 공극 하나의 길이 g [mm] 일 때의 자속밀도 [T] */
export const flux = (I: number, g: number) => (MU0 * EM.N * I) / (2 * g * 1e-3 + EM.lc / EM.muS);
/** 1 m²가 받는 힘 [N/m²] */
export const stress = (B: number) => (B * B) / (2 * MU0);
/** 두 자극이 철편을 당기는 힘 [N] */
export const pull = (I: number, g: number) => stress(flux(I, g)) * 2 * EM.S;
/** 공극과 철심 속에 쌓인 에너지 [J] */
export function energy(I: number, g: number) {
  const w = stress(flux(I, g));
  const gap = w * EM.S * 2 * g * 1e-3;
  const core = (w / EM.muS) * EM.S * EM.lc;
  return { gap, core, total: gap + core };
}
export const FMAX = pull(2, EM.g0);
/** 힘 화살표의 길이. 힘에 비례한다 */
export const arrowLength = (F: number) => (1.3 * F) / FMAX;
/** 그림의 공극 길이. 실제보다 크게 그린다 */
export const drawnGap = (g: number) => 0.2 * g;

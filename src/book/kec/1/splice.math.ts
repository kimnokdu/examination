/** 두 전선을 접속관으로 잇는 차례. q 는 0(자르기만 함)부터 4(절연까지 마침). x 는 전선을 따라, 이음 자리가 0 이다 */
export const STRIP = 0.72; // 벗기는 길이
export const SLEEVE = 0.6; // 접속관 길이의 반
export const TAPE = 1.1; // 절연 테이프가 덮는 길이의 반
export const R = { insulation: 0.28, tape: 0.34, sleeve: 0.21, dent: 0.148, strand: 0.047 } as const;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function splice(q: number) {
  const strip = STRIP * clamp(q);
  /** 이음 자리에서 각 전선 끝까지의 틈 */
  const gap = 0.75 * (1 - clamp(q - 1));
  const crimp = clamp(q - 2);
  const wrap = clamp(q - 3);
  return { strip, gap, sleeve: q > 1, crimp, dent: R.sleeve - (R.sleeve - R.dent) * crimp, wrap };
}

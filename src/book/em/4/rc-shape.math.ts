/**
 * 같은 물질(저항률 ρ, 유전율 ε)을 전극 사이에 채운 세 모양의 정전용량과 저항.
 * 저항은 ρε/C 로 구하지 않고 모양마다의 식으로 따로 셈한다. RC = ρε 인지는 시험이 본다.
 */
export const EPS0 = 8.855e-12;
/** 보기로 둔 물질: 저항률(Ω·m), 비유전율 */
export const [RHO, EPS_S] = [1e10, 2.5];
const EPS = EPS_S * EPS0;
/** 평행판의 넓이(m²), 동축의 길이(m) */
export const [AREA, LENGTH] = [0.5, 100];

export type Shape = 'plate' | 'coax' | 'ground';
/** 모양마다 바꾸는 치수 하나. base 가 견주는 처음 값 */
export const DIMS: Record<Shape, { label: string; min: number; max: number; step: number; base: number; unit: (v: number) => string }> = {
  plate: { label: '판 사이 d', min: 1, max: 5, step: 0.5, base: 2, unit: (v) => `${v.toFixed(1)} mm` },
  coax: { label: '반지름 비 b/a', min: 2, max: 6, step: 0.5, base: 3, unit: (v) => `${v.toFixed(1)}` },
  ground: { label: '전극 반지름 a', min: 0.5, max: 2, step: 0.25, base: 1, unit: (v) => `${v.toFixed(2)} m` },
};

export function capacitance(shape: Shape, g: number): number {
  if (shape === 'plate') return (EPS * AREA) / (g * 1e-3);
  if (shape === 'coax') return (2 * Math.PI * EPS * LENGTH) / Math.log(g);
  return 2 * Math.PI * EPS * g;
}
export function resistance(shape: Shape, g: number, rho: number): number {
  if (shape === 'plate') return (rho * g * 1e-3) / AREA;
  if (shape === 'coax') return (rho * Math.log(g)) / (2 * Math.PI * LENGTH);
  return rho / (2 * Math.PI * g);
}

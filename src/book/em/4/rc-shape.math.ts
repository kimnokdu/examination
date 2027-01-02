/**
 * 같은 물질(저항률 ρ, 유전율 ε)을 전극 사이에 채운 세 모양의 정전용량과 저항.
 * 저항은 ρε/C 로 구하지 않고 모양마다의 식으로 따로 셈한다. RC = ρε 인지는 시험이 본다.
 */
export const EPS0 = 8.855e-12;
/** 평행판의 넓이(m²), 동축의 길이(m) */
export const [AREA, LENGTH] = [0.5, 100];

export type Shape = 'plate' | 'coax' | 'ground';
const INSULATOR = { rho: 1e10, epsS: 2.5, ohm: { size: 1e6, unit: 'MΩ' }, second: { size: 1, unit: 's', digits: 3 } };
/**
 * 모양마다의 물질: 처음 저항률(Ω·m), 비유전율, 화면의 단위와 RC 의 자릿수, 그림 아래 글. 접지극은 절연물이 아니라 흙이다.
 * 흙의 RC 는 8.855 ns 로 셋째 자리의 반올림 경계라, 화면의 C × R 과 어긋나지 않게 두 자리만 적는다.
 */
export const MATERIALS = {
  plate: { ...INSULATOR, note: '절연물은 비유전율 2.5, 처음 저항률 10¹⁰ Ω·m이고 판은 0.5 m²다. 판 사이는 크게 키워 그렸고 가장자리의 퍼짐은 무시했다.' },
  coax: { ...INSULATOR, note: '절연물은 비유전율 2.5, 처음 저항률 10¹⁰ Ω·m이고 길이는 100 m다. 끝의 퍼짐은 무시했다.' },
  ground: { rho: 100, epsS: 10, ohm: { size: 1, unit: 'Ω' }, second: { size: 1e-9, unit: 'ns', digits: 2 }, note: '흙은 비유전율 10, 처음 저항률 100 Ω·m로 두었다. 상대 전극은 아주 먼 곳에 있다.' },
};
const epsilon = (shape: Shape) => MATERIALS[shape].epsS * EPS0;
/** 모양마다 바꾸는 치수 하나. base 가 견주는 처음 값 */
export const DIMS: Record<Shape, { label: string; min: number; max: number; step: number; base: number; unit: (v: number) => string }> = {
  plate: { label: '판 사이 d', min: 1, max: 5, step: 0.5, base: 2, unit: (v) => `${v.toFixed(1)} mm` },
  coax: { label: '비 b/a', min: 2, max: 6, step: 0.5, base: 3, unit: (v) => `${v.toFixed(1)}` },
  ground: { label: '반지름 a', min: 0.5, max: 2, step: 0.25, base: 1, unit: (v) => `${v.toFixed(2)} m` },
};

export function capacitance(shape: Shape, g: number): number {
  const EPS = epsilon(shape);
  if (shape === 'plate') return (EPS * AREA) / (g * 1e-3);
  if (shape === 'coax') return (2 * Math.PI * EPS * LENGTH) / Math.log(g);
  return 2 * Math.PI * EPS * g;
}
/** times 는 처음 저항률의 몇 배인가 */
export function resistance(shape: Shape, g: number, times: number): number {
  const rho = MATERIALS[shape].rho * times;
  if (shape === 'plate') return (rho * g * 1e-3) / AREA;
  if (shape === 'coax') return (rho * Math.log(g)) / (2 * Math.PI * LENGTH);
  return rho / (2 * Math.PI * g);
}

/** 모양별 정전용량. 길이는 m, 값은 F(원통과 두 전선은 1 m마다의 F/m). 진공 */
export const EPS0 = 8.855e-12;
/** 홀로 있는 도체구(상대 전극은 무한히 먼 곳) */
export const sphereCapacitance = (a: number) => 4 * Math.PI * EPS0 * a;
export const parallelPlateCapacitance = (S: number, d: number) => (EPS0 * S) / d;
/** 동심구: 안구 반지름 a, 바깥 구의 안쪽 반지름 b, 바깥 구 접지 */
export const concentricCapacitance = (a: number, b: number) => (4 * Math.PI * EPS0 * a * b) / (b - a);
export const coaxCapacitancePerMeter = (a: number, b: number) => (2 * Math.PI * EPS0) / Math.log(b / a);
/** 반지름 a, 중심 사이 d 인 평행 두 전선(d 가 a 보다 훨씬 클 때) */
export const twoWireCapacitancePerMeter = (a: number, d: number) => (Math.PI * EPS0) / Math.log((d - a) / a);
/** 전위계수로 적은, ±Q 를 준 두 도체의 정전용량 */
export const capacitanceFromPotentialCoefficients = (p11: number, p12: number, p22: number) => 1 / (p11 - 2 * p12 + p22);

export type CapacitorShape = 'plates' | 'spheres' | 'coax' | 'wires';
/** 치수 하나: 화면의 단위와 그것을 SI 로 바꾸는 곱 */
export interface Size { name: string; unit: string; si: number; min: number; max: number; step: number; start: number }
export interface Spec { first: Size; second: Size; top: number; ticks: number[]; across: number[]; unit: 'pF' | 'pF/m'; of: (x: number, y: number) => number }
export const SPECS: Record<CapacitorShape, Spec> = {
  plates: {
    first: { name: '넓이 S', unit: 'm²', si: 1, min: 0.05, max: 0.2, step: 0.05, start: 0.1 },
    second: { name: '간격 d', unit: 'mm', si: 1e-3, min: 0.5, max: 3, step: 0.5, start: 1 },
    top: 3600, ticks: [0, 900, 1800, 2700, 3600], across: [0.5, 1, 1.5, 2, 2.5, 3], unit: 'pF', of: parallelPlateCapacitance,
  },
  spheres: {
    first: { name: '안 반지름 a', unit: 'cm', si: 0.01, min: 2, max: 16, step: 2, start: 10 },
    second: { name: '바깥 반지름 b', unit: 'cm', si: 0.01, min: 20, max: 60, step: 5, start: 20 },
    top: 100, ticks: [0, 25, 50, 75, 100], across: [20, 30, 40, 50, 60], unit: 'pF', of: concentricCapacitance,
  },
  coax: {
    first: { name: '안 반지름 a', unit: 'mm', si: 1e-3, min: 1, max: 7, step: 1, start: 4 },
    second: { name: '바깥 반지름 b', unit: 'mm', si: 1e-3, min: 10, max: 40, step: 5, start: 20 },
    top: 160, ticks: [0, 40, 80, 120, 160], across: [10, 20, 30, 40], unit: 'pF/m', of: coaxCapacitancePerMeter,
  },
  wires: {
    first: { name: '전선 반지름 a', unit: 'mm', si: 1e-3, min: 1, max: 10, step: 1, start: 5 },
    second: { name: '중심 사이 d', unit: 'm', si: 1, min: 0.1, max: 2, step: 0.05, start: 1 },
    top: 14, ticks: [0, 2, 4, 6, 8, 10, 12, 14], across: [0.1, 0.5, 1, 1.5, 2], unit: 'pF/m', of: twoWireCapacitancePerMeter,
  },
};
/** 화면의 단위로 적은 치수의 정전용량(pF) */
export const picofarad = (shape: CapacitorShape, x: number, y: number) => SPECS[shape].of(x * SPECS[shape].first.si, y * SPECS[shape].second.si) * 1e12;

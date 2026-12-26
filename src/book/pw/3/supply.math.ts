/** 배전 전기방식: 전류, 전선의 무게, 1선당 전력. 모두 단상 2선식을 1로 본다 */
export type Method = '12' | '13' | '33' | '34';
export const METHODS: readonly Method[] = ['12', '13', '33', '34'];
export const NAME: Record<Method, string> = { 12: '단상 2선', 13: '단상 3선', 33: '3상 3선', 34: '3상 4선' };
/** 전선의 수와, 평형 부하일 때 전류가 흐르는 전선의 수 */
export const WIRES: Record<Method, number> = { 12: 2, 13: 3, 33: 3, 34: 4 };
export const LOADED: Record<Method, number> = { 12: 2, 13: 2, 33: 3, 34: 3 };

/**
 * 같게 두는 전압. load: 부하가 받는 전압 V(단상 3선과 3상 4선은 전압선-중성선 사이, 3상 3선은 선간).
 * line: 가장 큰 선간전압 V(단상 3선은 바깥 두 선, 3상은 선간).
 */
export type Basis = 'load' | 'line';

/** P = k·V·I 의 k. V 는 위에서 같게 둔 전압, I 는 전압선의 전류, 역률은 모두 같다 */
export const factor = (m: Method, basis: Basis): number => {
  const s = Math.sqrt(3);
  if (basis === 'load') return { 12: 1, 13: 2, 33: s, 34: 3 }[m];
  return { 12: 1, 13: 1, 33: s, 34: s }[m];
};

/** 같은 전력, 거리, 손실일 때: 전선 전류, 한 가닥의 단면적, 전선 전체 무게 */
export function sameLoss(m: Method, basis: Basis) {
  const current = 1 / factor(m, basis);
  // 손실 = 흐르는 전선 수 × I² × (1/A). 단상 2선(I = 1, A = 1)의 손실 2 와 같게 한다
  const area = (LOADED[m] * current * current) / 2;
  return { current, area, weight: (WIRES[m] * area) / 2 };
}

/** 같은 전압과 전선 전류일 때 전선 1가닥이 나르는 전력 */
export const perWire = (m: Method, basis: Basis) => factor(m, basis) / WIRES[m] / (factor('12', basis) / WIRES['12']);

import { invert, K, nestedPotentialMatrix, potentialMatrix, type Matrix } from './two-conductor.math';

export type Layout = 'apart' | 'nested';
export type Probe = 'Q1' | 'Q2' | 'V1' | 'V2';
/** 나란한 두 구(m) */
export const APART = { a: 0.3, b: 0.2, d: 1 };
/** 구와, 그것을 둘러싼 구껍질의 반지름(m) */
export const NESTED = { a: 0.1, b: 0.2, c: 0.3 };

/** 전위계수 [1/F] 와 용량계수 [F] */
export function coefficients(layout: Layout): { P: Matrix; q: Matrix } {
  const m = layout === 'apart' ? potentialMatrix(APART) : nestedPotentialMatrix(NESTED.a, NESTED.b, NESTED.c);
  const P = m.map((r) => r.map((x) => x * K)) as Matrix;
  return { P, q: invert(P) };
}
/** 실험 하나: 전하를 1 nC 주거나(다른 도체는 0), 전위를 1 V 로 두고 다른 도체를 접지한다. 전하는 C, 전위는 V */
export function experiment(layout: Layout, probe: Probe): { Q: [number, number]; V: [number, number]; column: 0 | 1 } {
  const { P, q } = coefficients(layout);
  const k = probe.endsWith('1') ? 0 : 1;
  const unit: [number, number] = k === 0 ? [1, 0] : [0, 1];
  if (probe.startsWith('Q')) return { Q: [unit[0] * 1e-9, unit[1] * 1e-9], V: [P[0][k] * 1e-9, P[1][k] * 1e-9], column: k };
  return { Q: [q[0][k], q[1][k]], V: unit, column: k };
}

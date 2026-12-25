import { describe, expect, it } from 'vitest';
import { coefficients, experiment } from './coefficient-read.math';

describe('계수 읽기 실험', () => {
  it('어느 실험이든 V = P Q 를 지킨다', () => {
    for (const layout of ['apart', 'nested'] as const) for (const probe of ['Q1', 'Q2', 'V1', 'V2'] as const) {
      const { P } = coefficients(layout);
      const { Q, V } = experiment(layout, probe);
      for (const i of [0, 1]) expect(P[i][0] * Q[0] + P[i][1] * Q[1]).toBeCloseTo(V[i], 6);
    }
  });
  it('껍질 속의 구의 값', () => {
    const { P, q } = coefficients('nested');
    expect(P[0][0]).toBeCloseTo(7.5e10, -1);
    expect(P[0][1]).toBeCloseTo(3e10, -1);
    expect(q[0][0] * 1e12).toBeCloseTo(22.22, 2);
    expect(q[0][1] * 1e12).toBeCloseTo(-22.22, 2);
    expect(q[1][1] * 1e12).toBeCloseTo(55.56, 2);
  });
});

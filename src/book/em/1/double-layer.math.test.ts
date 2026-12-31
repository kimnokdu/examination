import { expect, it } from 'vitest';
import { axisVolt, solid } from './double-layer.math';

/** 원판을 고리로 나눠 작은 쌍극자의 전위를 더한다: ∫ x / (4π r³) · 2πρ dρ */
function summed(x: number, a: number) {
  let v = 0;
  const n = 20000;
  for (let i = 0; i < n; i++) {
    const p = ((i + 0.5) * a) / n;
    v += ((x / (4 * Math.PI * Math.hypot(x, p) ** 3)) * 2 * Math.PI * p * a) / n;
  }
  return v;
}

it('입체각 식은 작은 쌍극자를 더한 값과 같고, 판을 지날 때 M_s/ε0 만큼 뛴다', () => {
  for (const [x, a] of [[0.4, 0.3], [-1, 2], [2, 0.5]]) expect(axisVolt(x, a)).toBeCloseTo(summed(x, a), 5);
  expect(axisVolt(1e-9, 1) - axisVolt(-1e-9, 1)).toBeCloseTo(1, 6);
  expect(axisVolt(1, 1e6)).toBeCloseTo(0.5, 5);
  expect(solid(1e-9, 1)).toBeCloseTo(2 * Math.PI, 6);
  expect(axisVolt(0.4, 0.3)).toBeCloseTo(0.1, 12);
});

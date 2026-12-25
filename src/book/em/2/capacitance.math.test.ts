import { describe, expect, it } from 'vitest';
import {
  capacitanceFromPotentialCoefficients, coaxCapacitancePerMeter, concentricCapacitance, EPS0, parallelPlateCapacitance,
  picofarad, sphereCapacitance, SPECS, twoWireCapacitancePerMeter, type CapacitorShape,
} from './capacitance.math';
import { nestedPotentialMatrix, potentialMatrix } from './two-conductor.math';
import page from './2-3.md?raw';

/** E(r) 를 r0 에서 r1 까지 더한 전위차 */
const volt = (e: (r: number) => number, r0: number, r1: number, n = 20000) => Array.from({ length: n }, (_, i) => e(r0 + ((i + 0.5) / n) * (r1 - r0))).reduce((s, v) => s + v, 0) * ((r1 - r0) / n);

describe('정전용량', () => {
  it('전계를 적분한 전위차와 맞는다', () => {
    expect(1 / volt((r) => 1 / (4 * Math.PI * EPS0 * r * r), 0.1, 0.2)).toBeCloseTo(concentricCapacitance(0.1, 0.2), 16);
    expect(1 / volt((r) => 1 / (2 * Math.PI * EPS0 * r), 0.004, 0.02)).toBeCloseTo(coaxCapacitancePerMeter(0.004, 0.02), 16);
    const d = 1, a = 0.005;
    // 두 전선은 d ≫ a 의 어림이라 적분값과 0.2% 안에서 맞는다
    expect(twoWireCapacitancePerMeter(a, d) * volt((x) => (1 / x + 1 / (d - x)) / (2 * Math.PI * EPS0), a, d - a, 200000)).toBeCloseTo(1, 2);
  });
  it('바깥 구가 아주 크면 홀로 있는 구, 좁으면 평행판', () => {
    expect(concentricCapacitance(0.1, 1e6) / sphereCapacitance(0.1)).toBeCloseTo(1, 5);
    expect(concentricCapacitance(1, 1.001) / parallelPlateCapacitance(4 * Math.PI, 0.001)).toBeCloseTo(1, 2);
  });
  it('전위계수로 적은 값과 같다', () => {
    const [[p11, p12], [, p22]] = nestedPotentialMatrix(0.1, 0.2, 0.3);
    const k = 1 / (4 * Math.PI * EPS0);
    expect(capacitanceFromPotentialCoefficients(p11 * k, p12 * k, p22 * k)).toBeCloseTo(concentricCapacitance(0.1, 0.2), 20);
    const [[s11, s12], [, s22]] = potentialMatrix({ a: 0.01, b: 0.01, d: 1 });
    expect(1 / (s11 - 2 * s12 + s22)).toBeCloseTo(1 / (200 - 2), 5);
  });
  it('두 전선은 글의 식과 그래프의 식이 같다', () => {
    expect(page).toContain(String.raw`C\approx\frac{\pi\varepsilon_0}{\ln\dfrac da}`);
    expect(twoWireCapacitancePerMeter(0.005, 1)).toBe((Math.PI * EPS0) / Math.log(1 / 0.005));
    expect(SPECS.wires.of).toBe(twoWireCapacitancePerMeter);
  });
  it('막대를 끝까지 옮겨도 그래프 안에 있다', () => {
    for (const [shape, s] of Object.entries(SPECS)) for (const x of [s.first.min, s.first.max]) for (const y of [s.second.min, s.second.max]) {
      const c = picofarad(shape as CapacitorShape, x, y);
      expect(c).toBeGreaterThan(0);
      expect(c).toBeLessThanOrEqual(s.top);
    }
  });
});

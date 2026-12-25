import { describe, expect, it } from 'vitest';
import { dropParts, exactRegulation, maxAngle, percentImpedance, regulation, terminalVoltage, zeroAngle } from './regulation-pf.math';

const theta = (Math.acos(0.8) * 180) / Math.PI;
describe('전압변동률', () => {
  it('지상은 더하고 진상은 뺀다', () => {
    expect(regulation(2, 3, theta)).toBeCloseTo(3.4, 9);
    expect(regulation(2, 3, -theta)).toBeCloseTo(-0.2, 9);
  });
  it('최댓값은 %Z, 그때의 역률은 p/%Z', () => {
    for (const q of [1, 3, 6]) {
      const top = maxAngle(2, q);
      expect(regulation(2, q, top)).toBeCloseTo(percentImpedance(2, q), 9);
      expect(Math.cos((top * Math.PI) / 180)).toBeCloseTo(2 / percentImpedance(2, q), 9);
      for (let t = -90; t <= 90; t += 1) expect(regulation(2, q, t)).toBeLessThanOrEqual(percentImpedance(2, q) + 1e-9);
      expect(regulation(2, q, zeroAngle(2, q))).toBeCloseTo(0, 9);
    }
  });
  it('정격 부하에서 100%, 무부하에서 100 + ε', () => {
    expect(terminalVoltage(2, 3, theta, 1)).toBe(100);
    expect(terminalVoltage(2, 3, theta, 0)).toBeCloseTo(103.4, 9);
    expect(terminalVoltage(2, 3, -theta, 0)).toBeCloseTo(99.8, 9);
  });
  it('근사식과 정확한 값의 차는 across²/200 쯤이다', () => {
    for (let t = -90; t <= 90; t += 10) {
      const { across } = dropParts(2, 6, t);
      expect(exactRegulation(2, 6, t) - regulation(2, 6, t)).toBeCloseTo(across ** 2 / 200, 1);
    }
  });
});

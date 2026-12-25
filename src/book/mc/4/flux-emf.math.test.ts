import { describe, expect, it } from 'vitest';
import { coreFlux, inducedEmf, MAGNETIZING, primaryMmf, primaryVoltage, secondaryMmf, windingDot } from './flux-emf.math';

const at = [0.1, 1, 2, 3, 4, 5.5];
describe('자속과 유도기전력', () => {
  it('e = −dφ/dωt 이고 v₁ 은 자속보다 90° 앞선다', () => {
    for (const x of at) {
      expect(inducedEmf(x)).toBeCloseTo(-(coreFlux(x + 1e-5) - coreFlux(x - 1e-5)) / 2e-5, 6);
      expect(primaryVoltage(x)).toBeCloseTo(coreFlux(x + Math.PI / 2), 9);
    }
  });
  it('부하가 있어도 두 기자력의 합은 여자분뿐이다', () => {
    for (const x of at) for (const load of [0, 1]) expect(primaryMmf(x, load) + secondaryMmf(x, load)).toBeCloseTo(MAGNETIZING * coreFlux(x), 9);
  });
  it('2차는 전원이 되어 내보내고 1차는 받아들인다(저항 부하)', () => {
    for (const x of at) {
      expect(secondaryMmf(x, 1) * inducedEmf(x)).toBeGreaterThanOrEqual(0);
      expect((primaryMmf(x, 1) - MAGNETIZING * coreFlux(x)) * primaryVoltage(x)).toBeGreaterThanOrEqual(0);
    }
  });
  it('오른나사: 위로 자속을 만드는 전류는 오른쪽 단면에서 뒤로 들어간다', () => {
    expect(windingDot(1, 1, 1)).toBe(-1);
    expect(windingDot(1, 1, -1)).toBe(1);
    expect(windingDot(1, -1, 1)).toBe(1);
    expect(windingDot(-1, 1, 1)).toBe(1);
  });
});

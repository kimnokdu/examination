import { describe, it, expect } from 'vitest';
import {
  loopAxisField, mutualInductance, refractedFieldRatio, refractionAngle, seriesInductance, skinDepthRatio, waveImpedancePi, waveSpeed,
} from '../math/em';

const rad = (d: number) => (d * Math.PI) / 180;

describe('유전체 경계의 굴절', () => {
  it('ε 2 → 6, 입사 30° 이면 굴절 60°', () => expect(refractionAngle(30, 2, 6)).toBeCloseTo(60, 9));
  it('ε 가 작은 쪽으로 가면 법선에 가까워진다', () => expect(refractionAngle(30, 2, 1)).toBeCloseTo(16.102, 3));
  it('0° 와 90° 는 그대로', () => {
    expect(refractionAngle(0, 2, 6)).toBe(0);
    expect(refractionAngle(90, 2, 6)).toBe(90);
  });
  it.each([[30, 2, 6], [50, 3, 1], [75, 1, 9]])('θ₁=%s ε₁=%s ε₂=%s: 접선 E 와 법선 D 가 연속', (t1, e1, e2) => {
    const t2 = refractionAngle(t1, e1, e2);
    const k = refractedFieldRatio(t1, e1, e2);
    expect(k * Math.sin(rad(t2))).toBeCloseTo(Math.sin(rad(t1)), 9);
    expect(e2 * k * Math.cos(rad(t2))).toBeCloseTo(e1 * Math.cos(rad(t1)), 9);
  });
});

describe('원형 코일', () => {
  it('중심 자계 NI/(2a) = 100 AT/m', () => expect(loopAxisField(10, 2, 0.1)).toBeCloseTo(100, 9));
  it('축 위 x = a 에서는 중심의 1/(2√2) 배', () => expect(loopAxisField(10, 2, 0.1, 0.1) / loopAxisField(10, 2, 0.1)).toBeCloseTo(1 / (2 * Math.SQRT2), 9));
});

describe('인덕턴스 접속', () => {
  it('M = k√(L₁L₂)', () => expect(mutualInductance(4, 9, 0.5)).toBe(3));
  it('가동 19, 차동 7', () => {
    expect(seriesInductance(4, 9, 3, true)).toBe(19);
    expect(seriesInductance(4, 9, 3, false)).toBe(7);
  });
});

describe('표피 두께와 전자파', () => {
  it('주파수 4배 → 1/2, 100배 → 1/10', () => {
    expect(skinDepthRatio(4)).toBe(0.5);
    expect(skinDepthRatio(100)).toBeCloseTo(0.1, 12);
  });
  it('εs = 4, μs = 1: 1.5×10⁸ m/s, 60π Ω', () => {
    expect(waveSpeed(4, 1)).toBe(1.5e8);
    expect(waveImpedancePi(4, 1)).toBe(60);
  });
  it('진공: 3×10⁸ m/s, 120π Ω', () => {
    expect(waveSpeed(1, 1)).toBe(3e8);
    expect(waveImpedancePi(1, 1)).toBe(120);
  });
});

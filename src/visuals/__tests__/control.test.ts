import { describe, it, expect } from 'vitest';
import {
  dampingKind, overshoot, firstOrderStep, secondOrderStep,
  bodeType1, bodeFirstOrder, phaseCrossover, gainCrossover, gainMarginDb, phaseMarginDeg, bodeIntegrator } from '../math/control';

describe('2차계', () => {
  it('감쇠 분류', () => {
    expect(dampingKind(0)).toBe('undamped');
    expect(dampingKind(0.5)).toBe('under');
    expect(dampingKind(1)).toBe('critical');
    expect(dampingKind(2)).toBe('over');
  });
  it('최대 오버슈트 ζ=0.5 → 16.3%', () => {
    expect(overshoot(0.5)).toBeCloseTo(0.163, 3);
    expect(overshoot(1)).toBe(0);
  });
  it('계단응답은 0에서 시작해 1로 수렴', () => {
    for (const z of [0.2, 0.5, 1, 2]) {
      expect(secondOrderStep(0, z, 4)).toBeCloseTo(0, 6);
      expect(secondOrderStep(20, z, 4)).toBeCloseTo(1, 3);
    }
  });
  it('부족제동 최대값 = 1 + Mp', () => {
    const z = 0.5, wn = 4, tp = Math.PI / (wn * Math.sqrt(1 - z * z));
    expect(secondOrderStep(tp, z, wn)).toBeCloseTo(1 + overshoot(z), 6);
  });
  it('1차계 t=τ 에서 63.2%', () => {
    expect(firstOrderStep(2, 2)).toBeCloseTo(0.632, 3);
  });
});

describe('보드선도', () => {
  it('K/(s(1+sT1)(1+sT2)) 위상교차 주파수 = 1/√(T1T2)', () => {
    expect(phaseCrossover(1, 0.5)).toBeCloseTo(Math.SQRT2, 9);
    expect(bodeType1(1, 1, 0.5, Math.SQRT2).phaseDeg).toBeCloseTo(-180, 6);
  });
  it('K=1, T1=1, T2=0.5 → 이득여유 20log3 = 9.54 dB', () => {
    expect(gainMarginDb(1, 1, 0.5)).toBeCloseTo(9.542, 2);
  });
  it('이득교차점에서 이득 0 dB, 위상여유 양수', () => {
    const wc = gainCrossover(1, 1, 0.5);
    expect(bodeType1(1, 1, 0.5, wc).magDb).toBeCloseTo(0, 4);
    expect(phaseMarginDeg(1, 1, 0.5)).toBeGreaterThan(0);
  });
  it('1차 지연요소 절점에서 −3 dB, −45°', () => {
    const r = bodeFirstOrder(1, 0.1, 10);
    expect(r.magDb).toBeCloseTo(-3.01, 2);
    expect(r.phaseDeg).toBeCloseTo(-45, 6);
  });
  it('적분요소 10/jω: ω=10 에서 0 dB, 10배마다 −20 dB, 위상 −90°', () => {
    expect(bodeIntegrator(10, 10).magDb).toBeCloseTo(0, 9);
    expect(bodeIntegrator(10, 1).magDb).toBeCloseTo(20, 9);
    expect(bodeIntegrator(10, 100).magDb).toBeCloseTo(-20, 9);
    expect(bodeIntegrator(10, 3).phaseDeg).toBe(-90);
  });
});

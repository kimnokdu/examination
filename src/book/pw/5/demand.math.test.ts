import { describe, expect, it } from 'vitest';
import { branchReactance, capacitorVoltage, load, resonantRatio, summary, total, transformerKva, lossFactor } from './demand.math';

describe('하루 부하', () => {
  it('출렁임과 시각 차를 바꾸어도 평균은 70 kW', () => {
    for (let a = 0; a <= 6; a++) for (let d = 0; d <= 6; d++) expect(summary(a, d).average).toBeCloseTo(70, 9);
  });
  it('개별 최대와 합성 최대가 식과 같다', () => {
    for (let a = 0; a <= 6; a++) for (let d = 0; d <= 6; d++) {
      const s = summary(a, d);
      expect(s.peaks[0]).toBeCloseTo(40 + 4.5 * a, 9);
      expect(s.peaks[1]).toBeCloseTo(30 + 4.5 * a, 9);
      expect(s.combined).toBeCloseTo(70 + a * (9 - d), 9);
    }
  });
  it('부등률은 1 이상, 부하율과 수용률은 1 이하, 부하율 = (평균/설비) × 부등률/수용률', () => {
    for (let a = 0; a <= 6; a++) for (let d = 0; d <= 6; d++) {
      const s = summary(a, d);
      expect(s.diversity).toBeGreaterThanOrEqual(1 - 1e-12);
      expect(s.loadFactor).toBeLessThanOrEqual(1 + 1e-12);
      expect(s.demand).toBeLessThanOrEqual(1);
      expect(s.loadFactor).toBeCloseTo((s.average / s.capacity) * (s.diversity / s.demand), 9);
    }
  });
  it('부하는 음이 아니고 합은 두 곳의 합', () => {
    for (let h = 0; h < 24; h++) {
      expect(load(0, h, 6, 6)).toBeGreaterThan(0);
      expect(load(1, h, 6, 6)).toBeGreaterThan(0);
      expect(total(h, 4, 3)).toBeCloseTo(load(0, h, 4, 3) + load(1, h, 4, 3), 9);
    }
  });
  it('본문의 변압기 용량', () => {
    expect(transformerKva([{ kw: 200, demand: 0.6 }, { kw: 150, demand: 0.8 }], 1.25, 0.9)).toBeCloseTo(213.333, 2);
  });
});

describe('직렬리액터', () => {
  it('제5고조파 공진은 4 %, 6 %면 유도성', () => {
    expect(resonantRatio(5)).toBeCloseTo(0.04, 12);
    expect(branchReactance(0.04, 5)).toBeCloseTo(0, 12);
    expect(branchReactance(0.06, 5)).toBeGreaterThan(0);
    expect(branchReactance(0.06, 1)).toBeLessThan(0);
    expect(resonantRatio(3)).toBeCloseTo(0.111, 3);
  });
  it('6 %를 넣으면 콘덴서 전압이 약 1.064 배', () => expect(capacitorVoltage(0.06)).toBeCloseTo(1.064, 3));
});

describe('손실계수의 어림식', () => {
  it('F^2와 F 사이에 있고 양 끝에서 두 값이 된다', () => {
    for (let F = 0; F <= 1.0001; F += 0.05) {
      for (const a of [0.1, 0.2, 0.3, 0.4]) {
        expect(lossFactor(F, a)).toBeGreaterThanOrEqual(F * F - 1e-12);
        expect(lossFactor(F, a)).toBeLessThanOrEqual(F + 1e-12);
      }
      expect(lossFactor(F, 0)).toBeCloseTo(F * F);
      expect(lossFactor(F, 1)).toBeCloseTo(F);
    }
    expect(lossFactor(0.6, 0.3)).toBeCloseTo(0.432);
  });
});

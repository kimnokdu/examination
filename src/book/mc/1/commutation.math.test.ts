import { expect, it } from 'vitest';
import { barCurrents, coilCurrent, density, reactanceVoltage, type CommutationKind } from './commutation.math';

const ALL: CommutationKind[] = ['linear', 'under', 'over', 'sine'];
it('어느 정류든 +I 에서 시작해 −I 로 끝나고, 두 편의 전류는 합이 같다', () => {
  for (const k of ALL) {
    expect(coilCurrent(0, k)).toBeCloseTo(1); expect(coilCurrent(1, k)).toBeCloseTo(-1);
    for (const u of [0.1, 0.5, 0.8]) { const b = barCurrents(u, k); expect(b.lead + b.tail).toBeCloseTo(2); }
  }
});
it('직선정류는 전류밀도가 늘 고르다', () => { for (const u of [0.05, 0.4, 0.95]) { expect(density(u, 'linear').lead).toBeCloseTo(1); expect(density(u, 'linear').tail).toBeCloseTo(1); } });
it('부족정류는 늦게 바뀌어 끝날 때 떠나는 편에, 과정류는 처음에 들어오는 편에 전류가 몰린다', () => {
  expect(coilCurrent(0.5, 'under')).toBeGreaterThan(0); expect(coilCurrent(0.5, 'over')).toBeLessThan(0);
  expect(density(0.99, 'under').lead).toBeGreaterThan(2); expect(density(0.01, 'under').tail).toBeLessThan(0.1);
  expect(density(0.01, 'over').tail).toBeGreaterThan(2); expect(density(0.99, 'over').lead).toBeLessThan(0.1);
});
it('정현정류는 처음과 끝에서 밀도가 0에 가깝고 그 사이에도 크게 몰리지 않는다', () => {
  expect(density(0.99, 'sine').lead).toBeLessThan(0.1); expect(density(0.01, 'sine').tail).toBeLessThan(0.1);
  let top = 0; for (let u = 0.01; u < 1; u += 0.01) top = Math.max(top, density(u, 'sine').lead, density(u, 'sine').tail);
  expect(top).toBeLessThan(1.2);
});
it('리액턴스 전압', () => expect(reactanceVoltage(5e-5, 50, 1e-3)).toBeCloseTo(5));

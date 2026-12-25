import { describe, expect, it } from 'vitest';
import { circuitValues, copperLoss, referToPrimary, referToSecondary, SAMPLE } from './refer-circuit.math';

describe('환산', () => {
  it('2차 → 1차는 a² 을 곱하고 1차 → 2차는 나눈다', () => {
    expect(referToPrimary(0.02, 30)).toBeCloseTo(18, 9);
    expect(referToSecondary(18, 30)).toBeCloseTo(0.02, 9);
  });
  it('그림의 수', () => {
    expect(circuitValues('primary')).toMatchObject({ r2: 3, x2: 5, load: 400, i2: 5 });
    expect(circuitValues('secondary')).toMatchObject({ r1: 0.03, x1: 0.05, load: 4, i1: 50 });
    expect(circuitValues('real').v1.toFixed(0)).toBe('2031');
    expect(circuitValues('secondary').v1).toBeCloseTo(circuitValues('real').v1 / SAMPLE.a, 9);
  });
  it('환산해도 동손은 그대로다', () => {
    for (const view of ['real', 'primary', 'secondary'] as const) for (const p of copperLoss(view)) expect(p).toBeCloseTo(75, 9);
  });
});

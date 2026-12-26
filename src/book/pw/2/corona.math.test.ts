import { describe, expect, it } from 'vitest';
import { bundledLine } from '../../../visuals/math/pw';
import { centers, density, G_AC, maxField, meanField, onset, peekLoss, surfaceField, type Count } from './corona.math';

describe('임계전압', () => {
  it('24.3 은 21.1 kV/cm 와 E = V/(r ln(D/r)) 에서 나온다', () => {
    expect((G_AC * Math.LN10) / 2).toBeCloseTo(24.3, 1);
    // 겉면 전계가 21.1 이 되는 전압이 임계전압이다
    expect(Math.abs(onset(1, 1, 1, 3, 800) / (G_AC * 1.5 * Math.log(800 / 1.5)) - 1)).toBeLessThan(0.001);
  });
  it('21.1 은 최댓값 약 30 kV/cm 의 실효값이다', () => expect(Math.abs(30 / Math.SQRT2 - G_AC)).toBeLessThan(0.2));
  it('표준 상태(760 mmHg, 20 ℃)의 상대공기밀도는 1', () => expect(density(760, 20)).toBeCloseTo(1, 2));
  it('임계전압보다 낮으면 손실이 없다', () => expect(peekLoss(60, 1, 2, 400, 80, 90)).toBe(0));
});
describe('복도체 겉면의 전계', () => {
  it.each([1, 2, 4] as Count[])('%s도체: 겉면을 훑은 가장 큰 값이 식과 같다', (n) => {
    let best = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3600; k++) best = Math.max(best, surfaceField(n, 199, i, (k / 3600) * 2 * Math.PI));
    expect(best).toBeCloseTo(maxField(n, 199), 4);
    expect(centers(n)).toHaveLength(n);
  });
  it('겉면의 전계를 한 바퀴 더해 평균하면 평균값이다', () => {
    let sum = 0;
    for (let k = 0; k < 360; k++) sum += surfaceField(4, 199, 0, (k / 360) * 2 * Math.PI);
    expect(sum / 360).toBeCloseTo(meanField(4, 199), 8);
  });
  it('앱의 복도체 도해와 같은 비를 낸다', () => {
    expect(maxField(1, 1) / maxField(2, 1)).toBeCloseTo(bundledLine(2).corona, 10);
    expect(maxField(1, 1) / maxField(4, 1)).toBeCloseTo(bundledLine(4).corona, 10);
  });
});

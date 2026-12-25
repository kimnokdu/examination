import { describe, expect, it } from 'vitest';
import { AT, circuitAt, circuitValues, copperLoss, num, referToPrimary, referToSecondary, SAMPLE } from './refer-circuit.math';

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
  it('세 장면 모두 화면에 적힌 전압·전류·임피던스로 옴의 법칙과 전력이 맞는다', () => {
    for (const view of ['real', 'primary', 'secondary'] as const) {
      const c = circuitAt(view, AT[view]);
      expect(c.merged).toBe(view === 'real' ? null : view);
      const v1 = Number(c.source.volt);
      const amps = c.currents.map((i) => Number(num(i)));
      const ohm = c.parts.map((p) => Number(num(p.ohm)));
      const load = Number(num(c.load.ohm));
      // 그대로일 때는 2차 쪽 값에 a² 을 곱해 1차에서 본 값으로 모은다
      const k = view === 'real' ? SAMPLE.a ** 2 : 1;
      const R = ohm[0] + k * (ohm[2] + load);
      const X = ohm[1] + k * ohm[3];
      expect(v1 / (amps[0] * Math.hypot(R, X))).toBeCloseTo(1, 3);
      // 전원의 유효전력 = 저항마다의 I²R 합
      const i2 = amps[1] ?? amps[0];
      const loss = amps[0] ** 2 * ohm[0] + i2 ** 2 * (ohm[2] + load);
      expect((v1 * amps[0] * R) / Math.hypot(R, X) / loss).toBeCloseTo(1, 3);
      expect(loss).toBeCloseTo(10150, 6);
      // 양쪽 고리가 있으면 전류의 비는 권수비다
      if (view === 'real') expect(amps[1] / amps[0]).toBeCloseTo(SAMPLE.a, 9);
    }
  });
  it('옮기는 동안에는 기호의 왼쪽이 1차, 오른쪽이 2차 값이다', () => {
    const half = circuitAt('primary', 250);
    expect(half.merged).toBeNull();
    expect(half.parts.map((p) => [p.name, p.ohm])).toEqual([['r_1', 3], ['x_1', 5], ['a²r_2', 3], ['x_2', 0.05]]);
    expect(half.load.ohm).toBe(4);
    expect(circuitAt('secondary', 120).parts.map((p) => p.name)).toEqual(['r_1', 'x_1/a²', 'r_2', 'x_2']);
  });
  it('환산해도 동손은 그대로다', () => {
    for (const view of ['real', 'primary', 'secondary'] as const) for (const p of copperLoss(view)) expect(p).toBeCloseTo(75, 9);
  });
});

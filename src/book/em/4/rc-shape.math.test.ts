import { describe, expect, it } from 'vitest';
import { capacitance, DIMS, EPS0, EPS_S, resistance, RHO, type Shape } from './rc-shape.math';

const shapes: Shape[] = ['plate', 'coax', 'ground'];

describe('저항과 정전용량', () => {
  it('어느 모양, 어느 치수, 어느 저항률이나 RC = ρε 이고 화면의 값끼리도 맞는다', () => {
    for (const s of shapes) {
      const d = DIMS[s];
      for (let g = d.min; g <= d.max + 1e-9; g += d.step) {
        for (const m of [0.5, 1, 2]) {
          const [c, r] = [capacitance(s, g), resistance(s, g, RHO * m)];
          expect(r * c).toBeCloseTo(RHO * m * EPS_S * EPS0, 10);
          const shown = Number((c * 1e9).toPrecision(4)) * 1e-9 * Number((r / 1e6).toPrecision(4)) * 1e6;
          expect(shown.toPrecision(3)).toBe((r * c).toPrecision(3));
        }
      }
    }
  });
  it('동축 저항은 얇은 껍질의 저항을 안에서 밖까지 더한 값이다', () => {
    const [a, b, n] = [1, 3, 2000];
    let sum = 0;
    for (let i = 0; i < n; i++) { const r = a + ((i + 0.5) * (b - a)) / n; sum += (RHO * (b - a)) / n / (2 * Math.PI * r * 100); }
    expect(resistance('coax', 3, RHO) / sum).toBeCloseTo(1, 5);
  });
  it('반구 전극의 저항은 반구 껍질의 저항을 무한히 먼 곳까지 더한 값이다', () => {
    let sum = 0;
    for (let r = 1; r < 1e4; r *= 1.001) sum += (RHO * r * 0.001) / (2 * Math.PI * (r * 1.0005) ** 2);
    expect(resistance('ground', 1, RHO) / sum).toBeCloseTo(1, 2);
  });
});

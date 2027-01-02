import { describe, expect, it } from 'vitest';
import { capacitance, DIMS, EPS0, MATERIALS, resistance, type Shape } from './rc-shape.math';

const shapes: Shape[] = ['plate', 'coax', 'ground'];

describe('저항과 정전용량', () => {
  it('어느 모양, 어느 치수, 어느 저항률이나 RC = ρε 이고 화면의 값끼리도 맞는다', () => {
    for (const s of shapes) {
      const d = DIMS[s];
      for (let g = d.min; g <= d.max + 1e-9; g += d.step) {
        for (const m of [0.5, 1, 2]) {
          const [c, r] = [capacitance(s, g), resistance(s, g, m)];
          const { rho, epsS, ohm, second } = MATERIALS[s];
          expect((r * c) / (rho * m * epsS * EPS0)).toBeCloseTo(1, 10);
          const shown = Number((c * 1e9).toPrecision(4)) * 1e-9 * Number((r / ohm.size).toPrecision(4)) * ohm.size;
          const text = (rc: number) => (rc / second.size).toPrecision(second.digits);
          expect(text(shown)).toBe(text(r * c));
        }
      }
    }
  });
  it('동축 저항은 얇은 껍질의 저항을 안에서 밖까지 더한 값이다', () => {
    const [a, b, n] = [1, 3, 2000];
    let sum = 0;
    for (let i = 0; i < n; i++) { const r = a + ((i + 0.5) * (b - a)) / n; sum += (1e10 * (b - a)) / n / (2 * Math.PI * r * 100); }
    expect(resistance('coax', 3, 1) / sum).toBeCloseTo(1, 5);
  });
  it('반구 전극의 저항은 반구 껍질의 저항을 무한히 먼 곳까지 더한 값이다', () => {
    let sum = 0;
    for (let r = 1; r < 1e4; r *= 1.001) sum += (100 * r * 0.001) / (2 * Math.PI * (r * 1.0005) ** 2);
    expect(resistance('ground', 1, 1) / sum).toBeCloseTo(1, 2);
  });
  it('접지극의 값은 본문의 흙(100 Ω·m, 반지름 0.5 m, 약 31.8 Ω)과 맞는다', () => {
    expect(resistance('ground', 0.5, 1)).toBeCloseTo(31.83, 2);
    expect(resistance('ground', 1, 1)).toBeCloseTo(15.92, 2);
    expect(capacitance('ground', 1) * 1e9).toBeCloseTo(0.5564, 4);
  });
});

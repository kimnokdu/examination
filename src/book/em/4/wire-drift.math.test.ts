import { describe, expect, it } from 'vitest';
import { area, count, drift, density, electron, FLUX, HALF, PERIOD, SHARE, volumes, xAt } from './wire-drift.math';

describe('도선 속의 전자', () => {
  it('어느 단면이나 1초에 지나는 부피가 같다(전류의 연속)', () => {
    for (const k of [0.5, 0.75, 1]) {
      const v = volumes(k);
      const dt = 1e-3;
      for (const x of [-2, 0, 0.5, 2]) {
        // x 에 있던 전자가 dt 뒤에 간 거리 × 단면적 = FLUX × dt
        const i = (x + HALF) / (2 * HALF) * 600;
        const w = v[Math.round(i)];
        const moved = x - xAt(v, w - FLUX * dt);
        expect(Math.abs((moved * area(x, k)) / dt / FLUX - 1)).toBeLessThan(0.03);
      }
    }
  });
  it('지름이 절반이면 전류밀도와 속도가 네 배다', () => {
    expect(density(0.5)).toBeCloseTo(4 * density(1));
    expect(drift(0.5)).toBeCloseTo(4 * drift(1));
    expect(density(1)).toBe(1);
    expect(drift(1)).toBeCloseTo(0.0734, 4);
  });
  it('화면의 속도는 넓은 곳의 값에 배수를 곱한 것과 맞는다', () => {
    for (let k = 0.5; k <= 1.001; k += 0.05) expect(Math.abs(Number(drift(k).toPrecision(3)) - 0.0734 * Number(density(k).toFixed(2)))).toBeLessThan(0.0008);
  });
  it('전자는 도선 안에 있고 전류와 반대로 가며, 한 바퀴 뒤에 이어 붙는다', () => {
    const v = volumes(0.5);
    const total = count(v) * SHARE;
    expect(Math.abs(total / v[v.length - 1] - 1)).toBeLessThan(0.05);
    for (let i = 0; i < count(v); i++) {
      const [x, y, z] = electron(v, 0.5, i, 1.3);
      expect(Math.abs(x)).toBeLessThanOrEqual(HALF);
      expect(Math.hypot(y, z) ** 2 * Math.PI).toBeLessThan(area(x, 0.5));
    }
    expect(electron(v, 0.5, 100, 0.2)[0]).toBeLessThan(electron(v, 0.5, 100, 0)[0]);
    const a = electron(v, 0.5, 7, 0.4);
    const b = electron(v, 0.5, 137, 0.4 + PERIOD);
    b.forEach((c, n) => expect(c).toBeCloseTo(a[n], 6));
  });
});

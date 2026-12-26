import { describe, expect, it } from 'vitest';
import { COIL, emfWave, fluxWave, forceOnMagnet, magnetEmf, magnetFlux, magnetFluxSlope, magnetTrip, swirlE, TRIP, WAVE } from './induction.math';

describe('자석과 코일', () => {
  it('자속의 기울기는 자속을 미분한 값이다', () => {
    for (let x = -3; x < 3; x += 0.13) expect(magnetFluxSlope(x)).toBeCloseTo((magnetFlux(x + 1e-4) - magnetFlux(x - 1e-4)) / 2e-4, 6);
  });
  it('자석이 가까울수록 자속이 크고, 가운데가 겹칠 때 가장 크다', () => {
    for (let x = TRIP.far; x < TRIP.deep; x += 0.1) expect(magnetFlux(x + 0.1)).toBeGreaterThan(magnetFlux(x));
    expect(magnetFluxSlope(COIL.at)).toBeCloseTo(0, 9);
  });
  it('속도는 자리를 미분한 값이고 처음과 끝이 이어진다', () => {
    for (let t = 0.05; t < TRIP.period; t += 0.17) expect(magnetTrip(t).v).toBeCloseTo((magnetTrip(t + 1e-5).x - magnetTrip(t - 1e-5).x) / 2e-5, 3);
    expect(magnetTrip(TRIP.period).x).toBeCloseTo(magnetTrip(TRIP.period - 1e-9).x, 6);
  });
  it('렌츠: N극을 넣으면 전류가 −, 빼면 +. S극이면 반대다', () => {
    expect(magnetEmf(-0.3, 1)).toBeLessThan(0);
    expect(magnetEmf(-0.3, -1)).toBeGreaterThan(0);
    expect(magnetEmf(-0.3, 1, -1)).toBeGreaterThan(0);
  });
  it('자석이 받는 힘은 언제나 움직임을 막고, 그 일률이 전기로 나온 일률과 같다', () => {
    for (const pole of [1, -1] as const) for (const v of [1.3, -0.7]) for (let x = TRIP.far; x <= TRIP.deep; x += 0.2) {
      const e = magnetEmf(x, v, pole);
      const F = forceOnMagnet(x, e, pole); // 저항 1
      expect(F * v).toBeLessThan(0);
      expect(-F * v).toBeCloseTo(e * e, 9);
    }
  });
});

describe('파형', () => {
  it('기전력은 −N dΦ/dt 이고 최댓값은 2πfNΦm', () => {
    for (const s of ['sine', 'ramp'] as const) for (const k of [1, 2, 3]) for (const u of [0.013, 0.11, 0.2, 0.37, 0.61, 0.93]) {
      const d = ((fluxWave(s, u + 1e-6, k) - fluxWave(s, u - 1e-6, k)) / 2e-6) * WAVE.f;
      expect(emfWave(s, u, k)).toBeCloseTo(-WAVE.N * WAVE.flux * d, 3);
    }
    expect(emfWave('sine', 0.5, 1)).toBeCloseTo(62.83, 2);
    expect(emfWave('sine', 0.25, 1)).toBeCloseTo(0, 9);
  });
  it('사인파의 기전력은 자속보다 90° 늦다', () => {
    for (const u of [0.1, 0.3, 0.8]) expect(emfWave('sine', u, 1) / emfWave('sine', 0.5, 1)).toBeCloseTo(fluxWave('sine', u - 0.25, 1), 9);
  });
});

it('돌아가는 전계를 한 바퀴 더하면 −dΦ/dt 다', () => {
  const [a, g] = [0.1, 40];
  for (const r of [0.02, 0.05, 0.1, 0.17, 0.25]) expect(swirlE(r, a, g) * 2 * Math.PI * r).toBeCloseTo(-g * Math.PI * Math.min(r, a) ** 2, 12);
  expect(swirlE(0.1, a, g)).toBeCloseTo(-2, 12);
});

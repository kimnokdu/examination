import { describe, expect, it } from 'vitest';
import { arrowLength, EM, energy, flux, FMAX, MU0, pull, stress } from './magnet.math';

describe('전자석', () => {
  it('암페어의 법칙: 길을 한 바퀴 더하면 NI 다', () => {
    const B = flux(1.3, 1.7);
    const Hg = B / MU0;
    const Hc = B / (MU0 * EM.muS);
    expect(Hg * 2 * 1.7e-3 + Hc * EM.lc).toBeCloseTo(EM.N * 1.3, 9);
  });
  it('자속이 일정할 때와 전류가 일정할 때의 힘이 같다', () => {
    const [I, g, h] = [1.5, 1.2, 1e-5];
    const B = flux(I, g);
    // 자속을 지키고 공극만 늘리면 에너지는 공극의 부피만큼 는다
    const dW = stress(B) * EM.S * 2 * h * 1e-3;
    expect(dW / (h * 1e-3)).toBeCloseTo(pull(I, g), 6);
    // 전류를 지키면 F = +dW/dg 에서 W = ½LI² 이 줄어든다
    const slope = (energy(I, g + h).total - energy(I, g - h).total) / (2 * h * 1e-3);
    expect(-slope / pull(I, g)).toBeCloseTo(1, 5);
  });
  it('전류의 제곱에 비례하고 공극이 넓으면 약해진다', () => {
    expect(pull(2, 1) / pull(1, 1)).toBeCloseTo(4, 9);
    expect(pull(1, 3)).toBeLessThan(pull(1, 0.5));
    expect(pull(0, 1)).toBe(0);
  });
  it('공극의 에너지와 철의 에너지의 비', () => {
    const e = energy(1, 1);
    expect(e.gap / e.core).toBeCloseTo((2e-3 * EM.muS) / EM.lc, 9);
  });
  it('화살표는 힘에 비례하고 가장 길 때가 1.3이다. 포화하지 않는 범위다', () => {
    expect(arrowLength(FMAX)).toBeCloseTo(1.3, 9);
    expect(arrowLength(FMAX / 2)).toBeCloseTo(0.65, 9);
    expect(flux(2, EM.g0)).toBeLessThan(1.5);
  });
});

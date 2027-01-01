import { expect, it } from 'vitest';
import { errorAt, reference, residual } from './tracking.math';

it('초기에 출력은 영이고 입력을 적분하면 오차도 적분된다', () => {
  for (let n = 0; n <= 2; n++) {
    for (let m = 0; m <= 2; m++) {
      expect(errorAt(n, m, 0)).toBe(reference(m, 0));
      if (!m) continue;
      for (const t of [0.1, 1, 4, 8]) {
        const h = 1e-5;
        expect((errorAt(n, m, t + h) - errorAt(n, m, t - h)) / (2 * h))
          .toBeCloseTo(errorAt(n, m - 1, t), 7);
      }
    }
  }
});

it('아홉 조합의 끝값과 발산, 이득의 영향을 확인한다', () => {
  for (let n = 0; n <= 2; n++) {
    for (let m = 0; m <= 2; m++) {
      const end = residual(n, m);
      if (Number.isFinite(end)) expect(errorAt(n, m, 100)).toBeCloseTo(end);
      else expect(errorAt(n, m, 200)).toBeGreaterThan(1.9 * errorAt(n, m, 100));
      for (const k of [1, 2, 4, 8]) {
        const s = 1e-8;
        const loop = k * [1 / (1 + s), 1 / s, (2 * s + 1) / s ** 2][n];
        const limit = 2 / (s ** m * (1 + loop));
        if (m <= n) expect(limit).toBeCloseTo(residual(n, m, k, 2), 5);
        else expect(limit).toBeGreaterThan(1e6);
      }
    }
  }
});

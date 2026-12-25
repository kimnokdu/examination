import { describe, expect, it } from 'vitest';
import { fill } from './fill.math';

describe('직렬과 병렬로 채우기', () => {
  it('끝값: 비면 1, 가득 차면 비유전율', () => {
    for (const k of ['series', 'parallel'] as const) {
      expect(fill(k, 0, 5).C).toBeCloseTo(1);
      expect(fill(k, 1, 5).C).toBeCloseTo(5);
    }
  });
  it('겹치면 D 가 같고 전압의 합이 그대로다. C 는 두 콘덴서의 직렬과 같다', () => {
    for (const f of [0.2, 0.5, 0.8]) {
      const s = fill('series', f, 4);
      expect(s.dAir).toBeCloseTo(s.eAir);
      expect(s.dIn).toBeCloseTo(4 * s.eIn);
      expect(s.eAir * (1 - f) + s.eIn * f).toBeCloseTo(1);
      const [a, b] = [1 / (1 - f), 4 / f];
      expect(s.C).toBeCloseTo((a * b) / (a + b));
    }
  });
  it('나누면 전계가 같고 C 는 더해진다. 언제나 겹친 것보다 크다', () => {
    for (const f of [0.2, 0.5, 0.8]) {
      const p = fill('parallel', f, 4);
      expect(p.C).toBeCloseTo((1 - f) * p.dAir + f * p.dIn);
      expect(p.C).toBeGreaterThan(fill('series', f, 4).C);
    }
  });
});

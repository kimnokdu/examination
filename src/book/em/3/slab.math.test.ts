import { describe, expect, it } from 'vitest';
import { ER, marks, N0, slab } from './slab.math';

describe('유전체를 밀어 넣는 콘덴서', () => {
  it('끝값: 비면 1배, 가득 차면 비유전율 배', () => {
    for (const mode of ['Q', 'V'] as const) {
      expect(slab(0, mode).C).toBe(1);
      expect(slab(1, mode).C).toBe(ER);
    }
    expect(slab(1, 'Q').V).toBeCloseTo(1 / ER);
    expect(slab(1, 'V').Q).toBeCloseTo(ER);
  });
  it('언제나 Q = CV 이고, 고정한 것은 변하지 않는다', () => {
    for (let f = 0; f <= 1; f += 0.05) {
      for (const mode of ['Q', 'V'] as const) { const s = slab(f, mode); expect(s.Q).toBeCloseTo(s.C * s.V); }
      expect(slab(f, 'Q').Q).toBeCloseTo(1);
      expect(slab(f, 'V').V).toBe(1);
    }
  });
  it('진전하에서 분극전하를 빼면 넓이당 수가 빈 곳과 같다(전계가 같다)', () => {
    for (let f = 0; f <= 1.0001; f += 0.05) {
      for (const mode of ['Q', 'V'] as const) {
        const m = marks(f, mode);
        const { E } = slab(f, mode);
        expect(Math.abs(m.empty - N0 * E * (1 - f))).toBeLessThanOrEqual(1);
        expect(Math.abs(m.filled - m.bound - N0 * E * f)).toBeLessThanOrEqual(1);
        expect(m.empty).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

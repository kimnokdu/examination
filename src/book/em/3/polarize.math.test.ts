import { describe, expect, it } from 'vitest';
import { FACE, LINES, N, START, TOP, faceCount, lines, meanCos, parts, polarization, turned } from './polarize.math';

describe('전계 속의 쌍극자', () => {
  it('전계가 없으면 쌍극자모멘트의 합이 0이다', () => {
    expect(START).toHaveLength(N);
    for (const a of [0, 1, 2]) expect(START.reduce((s, d) => s + d[a], 0)).toBeCloseTo(0, 9);
    expect(faceCount(0)).toBe(0);
  });
  it('정렬의 정도는 전계에 비례하고 겉면 전하도 그렇다', () => {
    for (const s of [0, 0.25, 0.5, 0.75, 1]) {
      expect(meanCos(turned(s))).toBeCloseTo(polarization(s), 6);
      expect(faceCount(s)).toBe(FACE * TOP * s);
    }
    for (const d of turned(1)) expect(Math.hypot(...d)).toBeCloseTo(1, 9);
  });
  it('D = ε₀E + P, 선의 수는 정수다', () => {
    for (const er of [1, 2, 3, 4, 6]) {
      const p = parts(er);
      expect(p.e0E + p.P).toBeCloseTo(p.D, 12);
      const n = lines(er);
      expect(Number.isInteger(n.e0E)).toBe(true);
      expect(n.e0E + n.P).toBe(LINES);
      expect(n.e0E / LINES).toBeCloseTo(p.e0E, 12);
    }
    expect(parts(1).P).toBe(0);
  });
});

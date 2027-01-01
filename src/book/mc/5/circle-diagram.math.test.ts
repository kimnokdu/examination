import { describe, expect, it } from 'vitest';
import { DIAG, DIAMETER, locked, noLoad, parts, point, shownParts } from './circle-diagram.math';

const { V, r1, r2, X, Iw, Im } = DIAG;

describe('원선도', () => {
  it('어느 슬립이든 끝점이 같은 원 위에 있다', () => {
    for (const s of [0, 0.01, 0.1, 0.5, 1, 3, Infinity]) {
      const p = point(s);
      expect(Math.hypot(p.x - (Im + DIAMETER / 2), p.y - Iw)).toBeCloseTo(DIAMETER / 2, 9);
    }
  });
  it('토막이 회로에서 셈한 전력과 같다', () => {
    for (const s of [0.02, 0.1, 0.5, 1]) {
      const t = parts(s);
      const I2 = V / Math.hypot(r1 + r2 / s, X);
      expect(3 * V * t.RU).toBeCloseTo(3 * I2 ** 2 * r1, 6);
      expect(3 * V * t.QR).toBeCloseTo(3 * I2 ** 2 * r2, 6);
      expect(3 * V * t.PR).toBeCloseTo((3 * I2 ** 2 * r2) / s, 6);
      expect(t.QR / t.PR).toBeCloseTo(s, 9);
      expect(t.UV + t.RU + t.QR + t.PQ).toBeCloseTo(t.PV, 9);
    }
    expect(parts(1).PQ).toBeCloseTo(0, 9);
  });
  it('화면에 적는 수가 더해진다', () => {
    for (let i = 2; i <= 100; i++) {
      const q = shownParts(i / 100);
      expect(q.PQ + q.QR + q.RU + q.UV).toBeCloseTo(q.P1, 9);
      expect(q.PQ + q.QR).toBeCloseTo(q.P2, 9);
    }
  });
  it('두 시험의 값', () => {
    expect(noLoad().V).toBe(380);
    expect(noLoad().P).toBeCloseTo(580.8, 6);
    expect(noLoad().I).toBeCloseTo(7.39, 2);
    expect(locked().V).toBeCloseTo(75.97, 2);
    expect(locked().P).toBeCloseTo(1080, 6);
    expect(locked().I0).toBeCloseTo(1.47, 2);
  });
});

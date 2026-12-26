import { describe, expect, it } from 'vitest';
import { abs, add, circuit, loadR, M, mul, powers, ROTOR, rotor, shownPowers } from './induction.math';

const SLIPS = [0.001, 0.02, 0.04, 0.1, 0.3, 0.7, 1];

describe('유도전동기의 등가회로', () => {
  it('2차 회로는 s로 나누어도, 저항을 둘로 갈라도 전류의 크기와 위상이 같다', () => {
    for (const s of SLIPS) {
      const a = rotor(s, 'real');
      for (const v of ['divided', 'split'] as const) {
        expect(rotor(s, v).I).toBeCloseTo(a.I, 9);
        expect(rotor(s, v).theta).toBeCloseTo(a.theta, 9);
      }
      expect(a.f).toBeCloseTo(s * ROTOR.f1);
      expect(a.E).toBeCloseTo(s * ROTOR.E2);
      expect(a.I).toBeCloseTo((s * ROTOR.E2) / Math.hypot(ROTOR.r2, s * ROTOR.x2), 9);
    }
  });
  it('회로가 키르히호프의 두 법칙을 지킨다', () => {
    for (const s of [0, ...SLIPS]) {
      const c = circuit(s);
      expect(abs(add(add(c.I0, c.I2), [-c.I1[0], -c.I1[1]]))).toBeLessThan(1e-9);
      const v = add(c.E1, mul(c.I1, [M.r1, M.x1]));
      expect(v[0]).toBeCloseTo(M.V1, 9);
      expect(v[1]).toBeCloseTo(0, 9);
    }
  });
  it('전력: 1차 입력 = 1차 동손 + 철손 + P2, 그리고 P2 : Pc2 : Po = 1 : s : 1−s', () => {
    for (const s of SLIPS) {
      const p = powers(s);
      expect(p.Pc1 + p.Pi + p.P2).toBeCloseTo(p.P1, 6);
      expect(p.Pc2 / p.P2).toBeCloseTo(s, 9);
      expect(p.Po / p.P2).toBeCloseTo(1 - s, 9);
    }
    expect(loadR(0.05, 0.1)).toBeCloseTo(1.9);
  });
  it('화면의 수는 그대로 더해도 맞는다', () => {
    for (let i = 1; i <= 100; i++) {
      const q = shownPowers(i / 100);
      expect(q.Pc1 + q.Pi + q.P2).toBeCloseTo(q.P1, 9);
      expect(q.Pc2 + q.Po).toBeCloseTo(q.P2, 9);
    }
  });
});

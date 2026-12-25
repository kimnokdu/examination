import { describe, expect, it } from 'vitest';
import { charged, energy, join, parallel, series, share, shownCharge } from './join.math';

describe('콘덴서의 접속', () => {
  it('병렬은 더하고 직렬은 역수를 더한다', () => {
    expect(parallel(3, 6)).toBe(9);
    expect(series(3, 6)).toBeCloseTo(2, 12);
  });
  it('병렬은 전압이 같고 전하가 용량에 비례, 직렬은 전하가 같고 전압이 용량에 반비례', () => {
    const p = share('parallel', 2, 6, 12);
    expect([p.v1, p.v2, p.q1 + p.q2]).toEqual([12, 12, p.Q]);
    const s = share('series', 2, 6, 12);
    expect(s.q1).toBeCloseTo(s.q2, 12);
    expect(s.v1 + s.v2).toBeCloseTo(12, 12);
    expect(s.v1 / s.v2).toBeCloseTo(3, 12);
  });
  it('화면에 적는 세 전하는 어느 시각에도 더해서 맞는다', () => {
    for (const [c1, c2] of [[2, 6], [3, 6], [2, 2]]) for (let i = 0; i <= 1000; i++) {
      const g = charged(i / 1000);
      const p = shownCharge('parallel', share('parallel', c1, c2, 12), g);
      // 0.1 단위의 정수로 견준다
      expect(Math.round(p.q1 * 10) + Math.round(p.q2 * 10)).toBe(Math.round(p.total * 10));
      expect(Math.abs(p.q2 - c2 * 12 * g)).toBeLessThan(0.11);
      const s = shownCharge('series', share('series', c1, c2, 12), g);
      expect([s.q1, s.q2]).toEqual([s.total, s.total]);
    }
  });
  it('이어 놓아도 전하는 보존되고, 잃는 에너지는 C1C2(V1−V2)²/2(C1+C2)', () => {
    for (const v2 of [0, 100, -100]) for (const g of [0, 0.3, 1]) {
      const r = join(3, 200, 1, v2, g);
      expect(3 * r.a + r.b).toBeCloseTo(600 + v2, 9);
    }
    const r = join(3, 200, 1, -100);
    expect(r.a).toBeCloseTo(r.b, 12);
    expect(r.lost).toBeCloseTo((3 / 4) * 300 ** 2 / 2, 9);
    expect(r.stored + r.lost).toBeCloseTo(energy(3, 200) + energy(1, 100), 9);
  });
});

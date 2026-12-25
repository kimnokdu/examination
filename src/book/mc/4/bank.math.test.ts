import { describe, expect, it } from 'vitest';
import { BUS_Y, BUS_Z, WIRE, wiring, type P3 } from './bank.math';
import { CONNS } from './connection.math';

/** 두 선분 사이의 거리(촘촘히 나누어 잰다) */
function apart(a: P3, b: P3, c: P3, d: P3) {
  const at = (p: P3, q: P3, t: number) => p.map((v, i) => v + (q[i] - v) * t);
  const toSeg = (x: number[]) => {
    const v = d.map((n, i) => n - c[i]);
    const len = v.reduce((s, n) => s + n * n, 0);
    const t = len ? Math.max(0, Math.min(1, v.reduce((s, n, i) => s + n * (x[i] - c[i]), 0) / len)) : 0;
    return Math.hypot(...x.map((n, i) => n - c[i] - v[i] * t));
  };
  let best = Infinity;
  for (let i = 0; i <= 500; i++) best = Math.min(best, toSeg(at(a, b, i / 500)));
  return best;
}

describe('세 대 잇기의 배선', () => {
  it('서로 다른 선(1차와 2차를 함께)은 닿지 않는다', () => {
    for (const { value } of CONNS) {
      const all = ([0, 1] as const).flatMap((s) => wiring(value, s).segs.map((g) => ({ ...g, key: `${s}${g.node}` })));
      let min = Infinity;
      for (const p of all) for (const q of all) if (p.key < q.key) min = Math.min(min, apart(p.a, p.b, q.a, q.b));
      expect(min, value).toBeGreaterThan(5 * WIRE);
    }
  });
  it('내려다보는 각 34°의 앞과 뒤 어디에서도 1차 세 모선의 화면 높이가 벌어져 있다', () => {
    const r = (34 * Math.PI) / 180;
    for (const sign of [1, -1]) {
      const h = [0, 1, 2].map((n) => BUS_Y[0][n] * Math.cos(r) + sign * BUS_Z[0][n] * Math.sin(r));
      expect(h[1] - h[0]).toBeGreaterThan(0.25);
      expect(h[2] - h[1]).toBeGreaterThan(0.25);
    }
  });
});

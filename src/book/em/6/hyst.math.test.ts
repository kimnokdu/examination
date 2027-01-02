import { describe, expect, it } from 'vitest';
import { bestPoint, demagB, falling, HARD, initial, loopArea, MAGNETS, MU0, muInitial, muMax, muR, operate, pOf, remanence, rising, SOFT, trip } from './hyst.math';

describe('이력곡선', () => {
  it.each([SOFT, HARD])('원점 대칭이고, 줄일 때 B_r 이 남고 −H_c 에서 0이다', (m) => {
    for (const H of [0, 0.3 * m.Hm, m.Hm]) expect(falling(m, H)).toBeCloseTo(-rising(m, -H), 9);
    expect(falling(m, -m.Hc)).toBeCloseTo(0, 12);
    expect(rising(m, m.Hc)).toBeCloseTo(0, 12);
    expect(remanence(m)).toBeGreaterThan(0.7 * m.Bs);
    expect(falling(m, m.Hm) - rising(m, m.Hm)).toBeLessThan(0.002);
    expect(initial(m, 0)).toBeCloseTo(0, 12);
  });
  it('넓이는 4 B_s H_c 이다', () => {
    expect(loopArea(SOFT) / (4 * SOFT.Bs * SOFT.Hc)).toBeCloseTo(1, 3);
    expect(loopArea(HARD) / (4 * HARD.Bs * HARD.Hc)).toBeCloseTo(1, 3);
    expect(Math.round(loopArea(SOFT))).toBe(320);
    expect(Math.round(loopArea(HARD) / 1000)).toBe(240);
  });
  it('움직임을 따라 ∮H dB 를 더하면 양수이고 넓이와 같다', () => {
    let sum = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const [a, b] = [trip(SOFT, 0.2 + (0.8 * i) / n), trip(SOFT, 0.2 + (0.8 * (i + 1)) / n)];
      sum += ((a.H + b.H) / 2) * (b.B - a.B);
    }
    expect(sum / loopArea(SOFT)).toBeCloseTo(1, 2);
  });
  it('움직임은 끊기지 않는다', () => {
    for (let i = 0; i < 500; i++) expect(Math.abs(trip(SOFT, (i + 1) / 500).B - trip(SOFT, i / 500).B)).toBeLessThan(0.2);
  });
});

describe('투자율', () => {
  it('초투자율보다 최대투자율이 크고 포화하면 다시 준다', () => {
    const top = muMax(SOFT);
    expect(muR(SOFT, 0.001)).toBeCloseTo(muInitial(SOFT), -1);
    expect(top.mu).toBeGreaterThan(2 * muInitial(SOFT));
    expect(muR(SOFT, SOFT.Hm)).toBeLessThan(top.mu / 2);
  });
});

describe('영구자석', () => {
  it('끝값', () => {
    for (const m of Object.values(MAGNETS)) {
      expect(demagB(m, 0)).toBeCloseTo(m.Br, 12);
      expect(demagB(m, m.Hc)).toBeCloseTo(0, 12);
    }
  });
  it('동작점은 곡선과 직선 위에 있고, 최대점보다 큰 BH 는 없다', () => {
    for (const m of Object.values(MAGNETS)) {
      const best = bestPoint(m);
      for (let s = 0; s <= 100; s += 5) {
        const o = operate(m, pOf(s));
        expect(o.B).toBeCloseTo(pOf(s) * MU0 * o.K, 6);
        expect(o.BH).toBeLessThanOrEqual(best.BH * (1 + 1e-9));
      }
      expect(operate(m, best.p).BH / best.BH).toBeCloseTo(1, 6);
    }
  });
  it('곧은 감자곡선의 최대 에너지적은 B_r H_c / 4 다', () => {
    expect(bestPoint(MAGNETS.neo).BH).toBeCloseTo(270e3, 0);
    expect(bestPoint(MAGNETS.alnico).BH).toBeCloseTo((0.8 * 100e3) / 3, 0);
  });
});

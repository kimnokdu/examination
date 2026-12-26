import { describe, expect, it } from 'vitest';
import { complex, divC, magnitude } from '../1/complex.math';
import { bandwidth, db, endDeg, exactDb, gain2, lag, lineDb, resonance, response, sineOutput, startDeg, steady, toPoint, typed, LAG2_Z } from './freq.math';

describe('정현파 입력', () => {
  it('출력은 y\' + y = sin ωt 를 푼 값이고 뒤에는 정상상태만 남는다', () => {
    for (const w of [0.3, 1, 4]) {
      let y = 0;
      const h = 1e-3;
      for (let i = 0; i < 3000; i++) {
        const t = i * h;
        const f = (u: number, a: number) => Math.sin(w * u) - a;
        const k1 = f(t, y), k2 = f(t + h / 2, y + (h / 2) * k1), k3 = f(t + h / 2, y + (h / 2) * k2), k4 = f(t + h, y + h * k3);
        y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
      }
      expect(sineOutput(w, 3)).toBeCloseTo(y, 8);
      expect(sineOutput(w, 30)).toBeCloseTo(steady(w, 30), 9);
    }
  });
});

describe('벡터궤적', () => {
  it('네 요소의 크기와 위상은 복소수로 바로 셈한 것과 같다', () => {
    for (const w of [0.1, 0.7, 1, 3, 9]) {
      const want = {
        lag1: divC(complex(2), complex(1, w)),
        integ: divC(complex(1), complex(0, w)),
        lag2: divC(complex(1), complex(1 - w * w, 2 * LAG2_Z * w)),
        dead: complex(Math.cos(w), -Math.sin(w)),
      };
      for (const [el, z] of Object.entries(want)) {
        const got = toPoint(response(el as keyof typeof want, w));
        expect(got.re).toBeCloseTo(z.re, 9);
        expect(got.im).toBeCloseTo(z.im, 9);
      }
    }
  });
  it('1차 지연의 궤적은 중심 (K/2, 0), 반지름 K/2 인 원이다', () => {
    for (const w of [0.2, 1, 5]) {
      const p = toPoint(response('lag1', w));
      expect(Math.hypot(p.re - 1, p.im)).toBeCloseTo(1, 9);
      expect(p.im).toBeLessThan(0);
    }
  });
  it('형과 극점의 수가 시작과 끝의 각을 정한다', () => {
    const near = (a: number, b: number) => expect(Math.abs(((a - b) % 360 + 540) % 360 - 180)).toBeLessThan(0.2);
    for (const n of [0, 1, 2]) {
      for (const lags of [1, 2]) {
        const at = (w: number) => { const z = typed(n, lags, w); return (Math.atan2(z.im, z.re) * 180) / Math.PI; };
        near(at(1e-4), startDeg(n));
        near(at(1e4), endDeg(n, lags));
        expect(magnitude(typed(n, lags, 1e4))).toBeLessThan(1e-3);
      }
    }
  });
});

describe('보드선도', () => {
  it('꺾임주파수에서 1차 요소는 −3 dB, −45° 이고 2차는 −20 log 2ζ 다', () => {
    expect(exactDb('lag1', 1) - lineDb('lag1', 1)).toBeCloseTo(-3.01, 2);
    expect(lag(1).deg).toBeCloseTo(-45, 9);
    for (const z of [0.1, 0.5, 1]) expect(exactDb('lag2', 1, z)).toBeCloseTo(-db(2 * z), 9);
  });
  it('한 decade 마다 꺾은선과 참 곡선의 기울기가 ±20, −40 dB 다', () => {
    for (const [f, slope] of [['integ', -20], ['diff', 20], ['lag1', -20], ['lag2', -40]] as const) {
      expect(lineDb(f, 1000) - lineDb(f, 100)).toBeCloseTo(slope, 9);
      expect(exactDb(f, 1000) - exactDb(f, 100)).toBeCloseTo(slope, 2);
    }
  });
});

describe('2차계의 공진', () => {
  it('식으로 구한 꼭대기와 대역폭이 곡선을 훑어 찾은 것과 같다', () => {
    for (const z of [0.05, 0.2, 0.5, 0.7]) {
      let best = 0, at = 0;
      for (let u = 0; u < 2; u += 1e-5) if (gain2(z, u) > best) { best = gain2(z, u); at = u; }
      const r = resonance(z)!;
      expect(r.peak).toBeCloseTo(best, 6);
      expect(r.u).toBeCloseTo(at, 3);
    }
    for (const z of [0.1, 0.5, 0.707, 1.2]) {
      let u = 0;
      while (gain2(z, u + 1e-5) > Math.SQRT1_2) u += 1e-5;
      expect(bandwidth(z)).toBeCloseTo(u, 3);
    }
  });
  it('ζ 가 1/√2 이상이면 1 을 넘지 않는다', () => {
    for (const z of [Math.SQRT1_2, 0.8, 1]) {
      expect(resonance(z)).toBeNull();
      for (let u = 0.01; u < 3; u += 0.01) expect(gain2(z, u)).toBeLessThanOrEqual(1);
    }
  });
});

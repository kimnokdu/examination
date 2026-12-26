import { describe, expect, it } from 'vitest';
import { magnitude } from '../1/complex.math';
import { CASES, contour, marginNotes, margins, one, openDeg, openLoop, openMag, R, turns, type Case } from './nyquist.math';
import { rightRoots } from './routh.math';

/** 세 경우의 폐루프 특성방정식 */
const CLOSED: Record<Case, number[]> = { calm: [1, 4, 6, 4, 3], wild: [1, 4, 6, 4, 9], unstable: [1, 2] };

describe('판별식 Z = N + P', () => {
  it('그림에 적은 이름의 전달함수를 그린다', () => {
    const at = (c: Case) => CASES[c].G({ re: 1, im: 0 }).re;
    expect([at('calm'), at('wild')]).toEqual([2 / 16, 8 / 16]);
    expect(CASES.unstable.G({ re: 2, im: 0 }).re).toBe(3);
  });
  it('−1 둘레를 돈 수에 개루프의 오른쪽 극점을 더하면 폐루프의 오른쪽 근의 수다', () => {
    for (const c of Object.keys(CASES) as Case[]) {
      expect(turns(c, 1)).toBeCloseTo(CASES[c].N, 3);
      expect(CASES[c].N + CASES[c].P).toBe(rightRoots(CLOSED[c]));
    }
  });
});

describe('s 평면의 경로', () => {
  it('오른쪽 극점은 모두 반원 안에 뚜렷이 들어 있다', () => {
    for (const c of Object.values(CASES)) {
      expect(c.poles.filter((p) => p > 0)).toHaveLength(c.P);
      for (const p of c.poles.filter((q) => q > 0)) expect(p).toBeLessThanOrEqual(R / 2);
    }
  });
  it('시계 방향으로 돌고, 극점 위를 지나지 않는다', () => {
    const pts = Array.from({ length: 401 }, (_, i) => contour(i / 400));
    const area = pts.slice(1).reduce((s, z, i) => s + (pts[i].re * z.im - z.re * pts[i].im) / 2, 0);
    expect(area).toBeCloseTo((-Math.PI * R * R) / 2, 2);
    for (const c of Object.values(CASES)) for (const p of c.poles) expect(Math.min(...pts.map((z) => Math.hypot(z.re - p, z.im)))).toBeGreaterThan(0.5);
  });
});

describe('이득여유와 위상여유', () => {
  it('크기와 위상이 복소수 값과 같다', () => {
    for (const w of [0.2, 1, 3]) {
      const z = openLoop(2, w);
      expect(magnitude(z)).toBeCloseTo(openMag(2, w), 10);
      const d = (Math.atan2(z.im, z.re) * 180) / Math.PI;
      expect(Math.cos(((d - openDeg(w)) * Math.PI) / 180)).toBeCloseTo(1, 10);
    }
  });
  it('위상 교차에서 허수부가 0 이고 GM 은 루스 판별의 임계 K 와 같다', () => {
    for (const K of [1, 2, 4, 8]) {
      const m = margins(K);
      expect(m.wpc).toBeCloseTo(2, 8);
      expect(openLoop(K, m.wpc).im).toBeCloseTo(0, 8);
      expect(m.gm).toBeCloseTo(5 / K, 8);
      expect(openMag(K, m.wgc)).toBeCloseTo(1, 9);
      // 0.25s³ + 1.25s² + s + K 의 오른쪽 근
      expect(rightRoots([0.25, 1.25, 1, K]) === 0).toBe(m.gmDb > 0 && m.pm > 0);
    }
    expect(margins(5).pm).toBeCloseTo(0, 6);
  });
});

describe('여유의 글', () => {
  it('K 가 임계 5보다 작을 때, 같을 때, 클 때 저마다 맞는 말을 한다', () => {
    const at = (K: number) => marginNotes(margins(K).a, margins(K).pm);
    expect(at(2).gain).toContain('키우면');
    expect(at(2).phase).toContain('더 돌 수 있는');
    expect(at(5).gain).toContain('지금 −1 위');
    expect(at(5).phase).toContain('지금 −180° 위');
    expect(at(8).gain).toContain('줄여야');
    expect(at(8).phase).toContain('지나쳤다');
    expect(one(margins(5).gmDb)).toBe('0.0');
    expect(one(margins(5).pm)).toBe('0.0');
  });
});

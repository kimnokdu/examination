import { describe, expect, it } from 'vitest';
import { magnitude } from '../1/complex.math';
import { CASES, margins, openDeg, openLoop, openMag, turns, type Case } from './nyquist.math';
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

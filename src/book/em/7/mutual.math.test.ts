import { describe, expect, it } from 'vitest';
import { C1, C2, coupling, L1, L2, mutualM, mutualOf, neumann, parallel, rings, series } from './mutual.math';

/** 같은 축의 두 둥근 고리의 상호인덕턴스: 타원적분의 식(맥스웰). 산술·기하 평균으로 K 와 E 를 낸다 */
function maxwell(a: number, b: number, d: number): number {
  const k2 = (4 * a * b) / ((a + b) ** 2 + d * d);
  let [x, y, sum, pow] = [1, Math.sqrt(1 - k2), k2 / 2, 1];
  while (Math.abs(x - y) > 1e-14) {
    const c = (x - y) / 2;
    [x, y] = [(x + y) / 2, Math.sqrt(x * y)];
    sum += pow * c * c;
    pow *= 2;
  }
  const K = Math.PI / (2 * x);
  const E = K * (1 - sum);
  const k = Math.sqrt(k2);
  return 4e-7 * Math.PI * Math.sqrt(a * b) * ((2 / k - k) * K - (2 / k) * E);
}

describe('노이만의 공식과 결합계수', () => {
  it('고리 조각을 더한 값이 타원적분의 식과 맞는다', () => {
    const one = (radius: number) => ({ radius, len: 0, turns: 1 });
    for (const d of [0.5, 1, 2]) {
      const got = neumann(rings(one(1), 0, 0, 96)[0], rings(one(0.8), d, 0, 96)[0]);
      expect(got / maxwell(0.05, 0.04, d * 0.05)).toBeCloseTo(1, 2);
    }
  });
  it('상반성: 어느 코일에서 재어도 같다', () => {
    const [a, b] = [rings(C1)[0], rings(C2, 0.7, 40)[2]];
    expect(neumann(a, b)).toBeCloseTo(neumann(b, a), 15);
  });
  it('직각이면 0, 뒤집으면 부호만 바뀌고, 멀수록 작다', () => {
    for (const d of [0, 0.5, 1.5]) {
      expect(Math.abs(coupling(d, 90))).toBeLessThan(1e-9);
      expect(coupling(d, 180)).toBeCloseTo(-coupling(d, 0), 9);
      expect(coupling(d, 0)).toBeGreaterThan(0);
    }
    const along = [0, 0.3, 0.6, 1, 1.5, 2, 3].map((d) => coupling(d, 0));
    for (let i = 1; i < along.length; i++) expect(along[i]).toBeLessThan(along[i - 1]);
    expect(along[0]).toBeLessThan(1);
    expect(mutualM(0, 0)).toBeLessThan(Math.sqrt(L1 * L2));
  });
});

describe('접속', () => {
  it('직렬의 합성 인덕턴스는 M 의 정의에서 나온다', () => {
    // 같은 전류 I 가 흐를 때 두 코일의 쇄교자속을 더해 I 로 나눈 것
    for (const k of [0, 0.5, 1]) for (const s of [1, -1] as const) {
      const M = mutualOf(16, 25, k);
      expect(series(16, 25, M, s)).toBeCloseTo(16 + s * M + (25 + s * M), 12);
    }
    expect(series(16, 25, 10, 1)).toBe(61);
    expect(series(16, 25, 10, -1)).toBe(21);
    expect(series(16, 25, 20, -1)).toBe(1);
  });
  it('병렬의 식은 두 갈래의 방정식을 푼 것과 같다', () => {
    const [l1, l2, m] = [7, 3, 1];
    for (const s of [1, -1] as const) {
      const M = s * m;
      const det = l1 * l2 - M * M;
      const rate = (l2 - M) / det + (l1 - M) / det; // 전압 1 V 일 때 전체 전류의 변화
      expect(parallel(l1, l2, m, s)).toBeCloseTo(1 / rate, 12);
    }
  });
});

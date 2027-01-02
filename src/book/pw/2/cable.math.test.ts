import { expect, it } from 'vitest';
import { ARMS, distance, HIDDEN, layerTop, LENGTH, needle, radius, STRAND, strands, unbalance } from './cable.math';
it('안쪽 층이 더 길게 드러나고 단면은 한 평면이다', () => {
  for (let i = 1; i < 6; i++) {
    expect(radius[i]).toBeGreaterThan(radius[i - 1]);
    expect(layerTop(i, 0)).toBeLessThan(layerTop(i - 1, 0));
    expect(layerTop(i, 1)).toBe(1.8);
  }
});
it('두 겹으로 꼰 소선은 열아홉 가닥이고 서로 겹치지 않는다', () => {
  expect(strands).toHaveLength(3 * 2 * 3 + 1);
  strands.forEach((p, i) => strands.slice(i + 1).forEach((q) => expect(Math.hypot(p.r * Math.cos(p.a) - q.r * Math.cos(q.a), p.r * Math.sin(p.a) - q.r * Math.sin(q.a))).toBeGreaterThanOrEqual(2 * STRAND - 1e-9)));
  expect(Math.max(...strands.map((s) => s.r)) + STRAND).toBeCloseTo(radius[0]);
});
it('브리지는 비례변의 비가 두 길의 비와 같을 때만 평형이고, 그때 읽은 거리가 감춘 고장점이다', () => {
  for (const x of HIDDEN) {
    const P = (x * ARMS) / (2 * LENGTH);
    expect(Number.isInteger(P)).toBe(true);
    expect(P / (ARMS - P)).toBeCloseTo(x / (2 * LENGTH - x));
    expect(unbalance(P, x)).toBeCloseTo(0, 12);
    expect(needle(P, x)).toBe(0);
    expect(distance(P)).toBe(x);
    for (let q = 5; q <= 50; q++) {
      if (q === P) continue;
      // P 가 모자라면 오른쪽(+), 넘치면 왼쪽(−)으로 눈에 보이게 기운다
      expect(Math.sign(needle(q, x))).toBe(Math.sign(P - q));
      expect(Math.abs(needle(q, x))).toBeGreaterThan(2);
    }
  }
});

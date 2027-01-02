import { it, expect } from 'vitest';
import { COIL, currentPath, dotEnd, fluxes, fluxSign, inputZ, winding, seriesH, parallelH, type End } from './wind.math';

/** 비오-사바르로 더한 코일 가운데의 자계. 상수는 뺐다 */
function center(path: ReturnType<typeof winding>, x: number) {
  const b = [0, 0, 0];
  for (let i = 1; i < path.length; i++) {
    const [p, q] = [path[i - 1], path[i]];
    const d = p.map((v, j) => q[j] - v);
    const r = [x, 0, 0].map((v, j) => v - (p[j] + q[j]) / 2);
    const c = Math.hypot(...r) ** 3;
    [0, 1, 2].forEach((j) => {
      b[j] += (d[(j + 1) % 3] * r[(j + 2) % 3] - d[(j + 2) % 3] * r[(j + 1) % 3]) / c;
    });
  }
  return b;
}
it('반대로 감으면 위에서 앞뒤가 바뀐다', () => {
  expect(winding(1, false)[12][2]).toBeCloseTo(0.65);
  expect(winding(1, true)[12][2]).toBeCloseTo(-0.65);
  expect(seriesH(0, true)).toBe(seriesH(0, false));
  expect(seriesH(6, false)).toBe(1);
  expect(seriesH(6, true)).toBe(25);
});
it('오른손으로 정한 자속의 방향이 비오-사바르로 더한 자계와 같다', () => {
  for (const reverse of [false, true])
    for (const fromRight of [false, true]) {
      const path = currentPath(COIL.half, reverse, fromRight);
      const [x, y, z] = center(path, COIL.half);
      expect(Math.sign(x)).toBe(fluxSign(path));
      expect(Math.hypot(y, z)).toBeLessThan(Math.abs(x) * 0.1);
    }
});
it('두 전류가 모두 점으로 들어가면 자속이 같은 쪽이고, 감기와 전류 가운데 하나만 뒤집으면 반대다', () => {
  expect([dotEnd(false), dotEnd(true)]).toEqual(['C', 'D']);
  for (const reverse of [false, true])
    for (const end of ['C', 'D'] as End[]) {
      const f = fluxes(reverse, end);
      expect(f.left === f.right).toBe(end === dotEnd(reverse));
      expect(fluxes(!reverse, end).right).toBe(-f.right);
      expect(fluxes(reverse, end === 'C' ? 'D' : 'C').right).toBe(-f.right);
    }
});
it('병렬 전압식의 해', () => {
  expect(parallelH(true)).toBeCloseTo(1 / (6 / 27 + 1 / 27));
  expect(parallelH(false)).toBeCloseTo(1 / (12 / 27 + 7 / 27));
});
it('완전결합이고 리액턴스가 부하보다 훨씬 크면 입력 임피던스가 권수비의 제곱 배다', () => {
  const z = inputZ(16e6, 1e6, 1, 6);
  expect(z.re).toBeCloseTo(96, 3);
  expect(z.im).toBeCloseTo(0, 2);
  expect(inputZ(16e6, 1e6, 0.9, 6).im).toBeGreaterThan(1e6);
});

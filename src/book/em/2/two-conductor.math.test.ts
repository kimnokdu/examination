import { describe, expect, it } from 'vitest';
import { basis, capacityMatrix, centers, farPotentialMatrix, field, lines, nestedPotentialMatrix, potentialMatrix, invert, solve, surfaceField, type Pair } from './two-conductor.math';

const p: Pair = { a: 0.3, b: 0.2, d: 1 };
/** 구 i 의 겉면에서 나가는 전속 ÷ 4π */
function flux(points: ReturnType<typeof solve>['points'], i: 0 | 1) {
  const R = [p.a, p.b][i], n = 2000;
  let s = 0;
  for (let k = 0; k < n; k++) { const th = ((k + 0.5) / n) * Math.PI; s += surfaceField(p, points, i, th) * Math.sin(th) * (Math.PI / n); }
  return (s * R * R) / 2;
}

describe('도체 둘의 계수', () => {
  it('영상전하로 만든 두 구는 등전위다', () => {
    for (const k of [0, 1] as const) for (const i of [0, 1] as const) for (const th of [0, 1, 2, 3.1]) {
      const R = [p.a, p.b][i], x = centers(p)[i] + R * Math.cos(th), h = R * Math.sin(th);
      const v = basis(p, k).reduce((s, c) => s + c.q / Math.hypot(x - c.x, h), 0);
      expect(v).toBeCloseTo(i === k ? 1 : 0, 6);
    }
  });
  it('전위계수와 용량계수는 대칭이고 부호가 성질대로다', () => {
    const P = potentialMatrix(p), C = capacityMatrix(p);
    expect(P[0][1]).toBeCloseTo(P[1][0], 6);
    expect(C[0][1]).toBeCloseTo(C[1][0], 6);
    expect(P[0][0]).toBeGreaterThan(P[0][1]);
    expect(C[0][0]).toBeGreaterThan(-C[0][1]);
    expect(C[0][1]).toBeLessThan(0);
  });
  it('멀수록 어림식에 가까워진다', () => {
    const far = { ...p, d: 5 };
    const [P, F] = [potentialMatrix(far), farPotentialMatrix(far)];
    for (const i of [0, 1]) for (const j of [0, 1]) expect(Math.abs(P[i][j] / F[i][j] - 1)).toBeLessThan(0.001);
  });
  it('껍질 속의 구: 안구의 행의 합이 0 이다', () => {
    const q = invert(nestedPotentialMatrix(0.1, 0.2, 0.3));
    expect(q[0][0] + q[0][1]).toBeCloseTo(0, 10);
    expect(q[0][0]).toBeCloseTo((0.1 * 0.2) / 0.1, 10);
    expect(q[1][0] + q[1][1]).toBeCloseTo(0.3, 10);
  });
  it('겉면의 전속은 준 전하와 같다', () => {
    const { points } = solve(p, 1, -0.5);
    expect(flux(points, 0)).toBeCloseTo(9, 3);
    expect(flux(points, 1)).toBeCloseTo(-4.5, 3);
    expect(field(points, 0, 0.1)[0]).toBeGreaterThan(0);
  });
  it('전하를 주지 않은 구는 가까운 쪽이 반대 부호, 먼 쪽이 같은 부호다', () => {
    const { points } = solve(p, 1, 0);
    expect(surfaceField(p, points, 1, Math.PI)).toBeLessThan(0);
    expect(surfaceField(p, points, 1, 0)).toBeGreaterThan(0);
    expect(lines(p, points, 1.3).length).toBeGreaterThan(3);
  });
});

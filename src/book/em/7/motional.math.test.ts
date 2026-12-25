import { expect, it } from 'vitest';
import { cross } from '../1/vec-product.math';
import { cutShare, endWithPlus, RAIL, railState, SPIN, spinCoil } from './motional.math';

it('막대의 기전력은 고리를 지나는 자속이 변하는 빠르기와 같고 렌츠의 법칙을 지킨다', () => {
  for (const up of [1, -1] as const) for (let t = 0.1; t < RAIL.period; t += 0.37) {
    const s = railState(t, up, true);
    const slope = (railState(t + 1e-5, up, true).flux - railState(t - 1e-5, up, true).flux) / 2e-5;
    // 막대에서 앞으로 흐르는 전류는 위에서 보아 시계 방향이라 아래쪽 자속을 만든다. 위를 + 로 한 기전력은 −emf 다
    const [corner, front] = [[1, 0, -1], [1, 0, 1]] as [number, number, number][];
    expect(cross(corner, front)[1]).toBeLessThan(0);
    expect(-s.emf).toBeCloseTo(-slope, 3);
    // 힘은 움직임을 막고, 민 일률이 모두 전기가 된다
    if (Math.abs(s.v) > 1e-6) expect(s.force * s.v).toBeLessThan(0);
    expect(-s.force * s.v).toBeCloseTo(s.emf * s.i, 9);
    expect(railState(t, up, false).force).toBeCloseTo(0, 12);
  }
});
it('자계가 위로 향할 때 막대가 저항에서 멀어지면 가(+z) 끝이 +, 다가오면 나 끝이 +다', () => {
  const [away, near] = [RAIL.period / 4, (3 * RAIL.period) / 4];
  // 저항은 막대가 가는 범위보다 −x 쪽에 있으므로 v > 0 이 멀어지는 쪽이다
  expect(RAIL.left).toBeLessThan(RAIL.mid - RAIL.swing);
  expect(railState(away, 1, false).v).toBeGreaterThan(0);
  expect(cross([1, 0, 0], [0, 1, 0])[2]).toBeGreaterThan(0);
  expect([away, near].map((t) => endWithPlus(railState(t, 1, false).emf))).toEqual(['가', '나']);
  expect([away, near].map((t) => endWithPlus(railState(t, -1, false).emf))).toEqual(['나', '가']);
});

it('비스듬히 움직이면 사인만큼이고 화면 뒤쪽이다', () => {
  expect(cutShare(90)).toBeCloseTo(-1, 12);
  expect(cutShare(30)).toBeCloseTo(-0.5, 12);
  expect(cutShare(0)).toBeCloseTo(0, 12);
});

it('도는 코일: 두 변의 기전력을 더한 값이 −dΦ/dt 이고 BSω sin θ 다', () => {
  for (let a = 0; a < 7; a += 0.31) {
    const s = spinCoil(a);
    expect(s.emf).toBeCloseTo(-(spinCoil(a + 1e-5).flux - spinCoil(a - 1e-5).flux) / 2e-5, 6);
    expect(s.emf).toBeCloseTo(2 * SPIN.half * SPIN.len * Math.sin(a), 9);
    expect(cross(s.normal, s.side)[2]).toBeGreaterThan(0);
  }
});

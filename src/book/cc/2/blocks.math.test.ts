import { describe, expect, it } from 'vitest';
import { closed, loopsOf, mason, overlapped, reduced, SAMPLE, separated, solve, type Gains } from './blocks.math';

const SETS: Gains[] = [SAMPLE, { G1: 4, G2: 6, G3: 2, H1: 0.5, H2: 0.5 }, { G1: 1.5, G2: 0.4, G3: 7, H1: 2, H2: 0.1 }, { G1: -3, G2: 2, G3: 0.5, H1: 0.7, H2: -0.2 }];

describe('메이슨 공식과 연립방정식', () => {
  it.each(SETS)('두 선도에서 같은 값이 나온다 %o', (g) => {
    for (const edges of [overlapped(g), separated(g)]) expect(mason(edges, 'R', 'C').total).toBeCloseTo(solve(edges, 'R', 'C'), 10);
  });
  it('계 A: 전향경로 하나, 루프 둘, Δ1 = 1', () => {
    const { G1, G2, G3, H1, H2 } = SAMPLE;
    const m = mason(overlapped(SAMPLE), 'R', 'C');
    expect(m.paths.map((p) => [p.gain, p.delta])).toEqual([[G1 * G2 * G3, 1]]);
    expect(m.loops.map((l) => l.gain).sort()).toEqual([-G1 * G2 * H1, -G2 * G3 * H2].sort());
    expect(m.delta).toBeCloseTo(1 + G1 * G2 * H1 + G2 * G3 * H2);
    expect(m.total).toBeCloseTo(24 / 7);
  });
  it('계 B: 떨어진 루프의 곱이 Δ에 들어가고, G3 경로의 Δ2 는 Δ 와 같다', () => {
    const g = { G1: 4, G2: 6, G3: 2, H1: 0.5, H2: 0.5 };
    const m = mason(separated(g), 'R', 'C');
    expect(loopsOf(separated(g))).toHaveLength(2);
    expect(m.delta).toBe(12);
    expect(m.paths.map((p) => [p.gain, p.delta])).toEqual(expect.arrayContaining([[24, 1], [2, 12]]));
    expect(m.total).toBeCloseTo(4);
    expect(m.total).toBeCloseTo(closed(4, 0.5, -1)! * closed(6, 0.5, -1)! + 2);
  });
  it.each(SETS)('블록으로 줄인 다섯 장면이 모두 같다 %o', (g) => {
    const all = reduced(g);
    for (const v of all) expect(v).toBeCloseTo(all[0], 10);
  });
  it('궤환 접속의 부호', () => {
    expect(closed(10, 1, -1)).toBeCloseTo(10 / 11);
    expect(closed(10, 0.05, 1)).toBeCloseTo(20);
    expect(closed(2, 0.5, 1)).toBeNull();
  });
});

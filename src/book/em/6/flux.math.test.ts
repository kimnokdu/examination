import { describe, expect, it } from 'vitest';
import { A, B, crossings, field, lines, UNIT } from './flux.math';

describe('긴 자석의 B 와 H', () => {
  it('윗면에서 B 의 법선 성분은 이어지고 H 의 법선 성분은 J/μ0 만큼 뛴다', () => {
    const e = 1e-7;
    for (const x of [0, 0.2, 0.4]) {
      expect(field('B', x, B - e)[1]).toBeCloseTo(field('B', x, B + e)[1], 5);
      expect(field('H', x, B + e)[1] - field('H', x, B - e)[1]).toBeCloseTo(1, 5);
    }
  });
  it('옆면에서 H 의 접선 성분은 이어진다', () => {
    const e = 1e-7;
    for (const y of [0, 0.6, 1]) expect(field('H', A - e, y)[1]).toBeCloseTo(field('H', A + e, y)[1], 5);
  });
  it('속의 H 는 자화와 반대이고 B 는 같은 쪽이다', () => {
    expect(field('H', 0, 0)[1]).toBeCloseTo((-2 / Math.PI) * Math.atan(A / B), 10);
    expect(field('B', 0, 0)[1]).toBeGreaterThan(0);
  });
  it('B 는 어느 원이든 나간 수와 들어온 수가 같다', () => {
    const list = lines('B');
    for (let k = -19; k <= 19; k++) {
      const c = crossings(list, k / 10, 0.75);
      expect(c.filter((x) => x.out).length, `yc=${k / 10}`).toBe(c.filter((x) => !x.out).length);
    }
  });
  it('H 는 N극 면을 감싸면 나가기만 하고, 그 수가 자극의 몫이다', () => {
    const c = crossings(lines('H'), B, 0.75);
    expect(c.filter((x) => !x.out)).toHaveLength(0);
    expect(c.length).toBe(Math.round((2 * A) / UNIT));
    const s = crossings(lines('H'), -B, 0.75);
    expect(s.filter((x) => x.out)).toHaveLength(0);
    expect(s.length).toBe(c.length);
  });
});

import { describe, expect, it } from 'vitest';
import { CELLS, magnetization, state, WALL } from './domains.math';

describe('자구 모형', () => {
  it('자계가 없으면 자구끼리 지워 0 이고, 가장 세면 모두 가지런해 1 이다', () => {
    expect(magnetization(0)).toBe(0);
    expect(magnetization(1)).toBeCloseTo(1, 12);
    expect(state(1).every((c) => c.angle === 0)).toBe(true);
  });
  it('자벽의 이동이 끝나면 쉬운 방향 30° 의 코사인이다', () => {
    expect(state(WALL).every((c) => c.won)).toBe(true);
    expect(magnetization(WALL)).toBeCloseTo(Math.cos(Math.PI / 6), 12);
  });
  it('줄지 않고 늘며 포화를 넘지 않는다', () => {
    let before = 0;
    for (let n = 0; n <= 100; n++) {
      const m = magnetization(n / 100);
      expect(m).toBeGreaterThanOrEqual(before - 1e-12);
      expect(m).toBeLessThanOrEqual(1 + 1e-12);
      before = m;
    }
  });
  it('처음 네 자구는 크기가 같다', () => {
    for (const a of [30, -60, 210, 120]) expect(CELLS.filter((c) => c.home === a)).toHaveLength(CELLS.length / 4);
  });
});

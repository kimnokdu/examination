import { describe, expect, it } from 'vitest';
import { limit } from './touch.math';

describe('레일 전위의 접촉전압', () => {
  it('경계 0.5초와 300초는 아래 칸에 든다', () => {
    expect([0.1, 0.5, 0.51, 300, 301].map((t) => limit('ac', t))).toEqual([670, 670, 65, 65, 60]);
    expect([0.1, 0.5, 0.51, 300, 301].map((t) => limit('dc', t))).toEqual([535, 535, 150, 150, 120]);
  });
  it('작업장은 시간과 상관없이 25 V 와 60 V 다', () => {
    for (const t of [0.1, 10, 1000]) {
      expect(limit('ac', t, true)).toBe(25);
      expect(limit('dc', t, true)).toBe(60);
    }
  });
});

import { describe, it, expect } from 'vitest';
import { mulberry32, shuffle } from '../shuffle';

describe('shuffle', () => {
  it('같은 시드면 같은 순서', () => {
    expect(shuffle([1, 2, 3, 4, 5, 6], mulberry32(7))).toEqual(shuffle([1, 2, 3, 4, 5, 6], mulberry32(7)));
  });
  it('원소는 그대로, 원본은 변경 없음', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, mulberry32(1));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
  it('난수 범위 0 이상 1 미만', () => {
    const r = mulberry32(42);
    for (let i = 0; i < 1000; i++) { const v = r(); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
});

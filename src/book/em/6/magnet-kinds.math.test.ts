import { describe, expect, it } from 'vitest';
import { net } from './magnet-kinds.math';

describe('자성의 다섯 가지', () => {
  it('자계가 없을 때: 페리만 자구 안에 합이 남는다', () => {
    for (const k of ['dia', 'para', 'ferro', 'anti'] as const) expect(net(k, 0)).toBe(0);
    expect(net('ferri', 0)).toBeGreaterThan(0);
  });
  it('자계를 걸면 반자성은 반대, 상자성은 같은 쪽으로 조금, 강자성은 모두 나란하다', () => {
    expect(net('dia', 1)).toBeLessThan(0);
    expect(net('para', 1)).toBeGreaterThan(0);
    expect(net('para', 1)).toBeLessThan(0.3);
    expect(net('ferro', 1)).toBe(1);
    expect(net('anti', 1)).toBe(0);
  });
});

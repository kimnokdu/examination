import { describe, expect, it } from 'vitest';
import { penCircuit, R_SOURCE, U0 } from './pen.math';

describe('PEN 도체의 단선', () => {
  it('추가 접지가 없으면 전류는 없는데 외함은 상전압', () => {
    expect(penCircuit(true, 0)).toEqual({ current: 0, touch: U0, load: 0 });
  });
  it('추가 접지가 낮을수록 외함 전압이 낮다', () => {
    const [a, b] = [penCircuit(true, 100), penCircuit(true, 10)];
    expect(a.touch).toBeCloseTo((U0 * 100) / 132, 6);
    expect(b.touch).toBeCloseTo((U0 * 10) / 42, 6);
    // 전압의 합: 부하 + 외함(추가 접지) + 전원측 접지 = 상전압
    for (const r of [a, b]) expect(r.load + r.touch + r.current * R_SOURCE).toBeCloseTo(U0, 6);
  });
  it('이어져 있으면 몇 V 만 걸린다', () => {
    expect(penCircuit(false, 0).touch).toBeLessThan(3);
    expect(penCircuit(false, 100)).toEqual(penCircuit(false, 0));
  });
});

import { describe, expect, it } from 'vitest';
import { dropExtra, dropLimit, fillRatio, maxWires, SPAN } from './wiring.math';

describe('배선설비', () => {
  it('지지점 간격', () => {
    expect([SPAN.pvc, SPAN.duct, SPAN.cable, SPAN.insulator, SPAN.track]).toEqual([1.5, 3, 2, 2, 2]);
    expect(SPAN.metal).toBeNull();
  });
  it('덕트의 전선 단면적 20 %, 50 %', () => {
    expect(maxWires(20, 5000, 'power')).toBe(50);
    expect(maxWires(35, 5000, 'power')).toBe(28);
    expect(maxWires(20, 5000, 'control')).toBe(125);
    expect(fillRatio(50, 20, 5000)).toBeCloseTo(0.2);
  });
  it('전압강하: 100 m 뒤로 늘고 0.5 % 에서 멈춘다', () => {
    expect(dropLimit('low', 'light', 100)).toBe(3);
    expect(dropExtra(160)).toBeCloseTo(0.3);
    expect(dropLimit('low', 'other', 200)).toBeCloseTo(5.5);
    expect(dropLimit('high', 'other', 300)).toBeCloseTo(8.5);
  });
});

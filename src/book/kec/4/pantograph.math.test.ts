import { describe, expect, it } from 'vitest';
import { contact, STAGGER, zigzag } from './pantograph.math';

describe('전차선의 편위', () => {
  it('지지점에서 좌우 200 mm 를 번갈아 가고 지지점 사이의 가운데에서 궤도 중심을 지난다', () => {
    expect([0, 1, 2, 3].map(zigzag)).toEqual([1, -1, 1, -1]);
    expect(zigzag(0.5)).toBeCloseTo(0);
    expect(zigzag(-0.25)).toBeCloseTo(0.5);
    expect(contact(1, true)).toBe(-STAGGER);
  });
  it('편위가 없으면 언제나 같은 자리에 닿는다', () => {
    expect([0, 0.3, 1.7].map((u) => contact(u, false))).toEqual([0, 0, 0]);
  });
});

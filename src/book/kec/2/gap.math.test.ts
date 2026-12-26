import { describe, expect, it } from 'vitest';
import { enough, GAP, WIRE_KINDS } from './gap.math';

describe('저압 가공전선과 건조물', () => {
  it('위 2, 2, 1 m / 옆 1.2, 0.8, 0.4 m', () => {
    expect(WIRE_KINDS.map((k) => GAP[k].above)).toEqual([2, 2, 1]);
    expect(WIRE_KINDS.map((k) => GAP[k].side)).toEqual([1.2, 0.8, 0.4]);
  });
  it('값과 같으면 지킨 것(이상)', () => {
    expect(enough('insulated', 'side', 1.2)).toBe(true);
    expect(enough('insulated', 'side', 1.1)).toBe(false);
    expect(enough('cable', 'above', 1)).toBe(true);
  });
});

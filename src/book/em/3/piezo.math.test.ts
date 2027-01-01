import { describe, expect, it } from 'vitest';
import { FULL, change, shape, surface } from './piezo.math';

describe('압전·초전 결정', () => {
  it('가만히 두면 남는 전하가 없다', () => {
    for (const a of ['along', 'side', 'heat'] as const) {
      expect(surface(a, 0)).toEqual({ sign: 0, count: 0 });
      expect(shape(a, 0)).toEqual([1, 1]);
    }
  });
  it('누름과 당김, 가열과 냉각은 부호가 반대다', () => {
    for (const a of ['along', 'side', 'heat'] as const) {
      expect(surface(a, 1).sign).toBe(-surface(a, -1).sign);
      expect(surface(a, 1).count).toBe(surface(a, -1).count);
    }
    expect(surface('along', 1)).toEqual({ sign: -1, count: FULL });
    expect(surface('heat', 1).sign).toBe(-1);
  });
  it('옆에서 누르면 위아래로 누른 것과 반대 부호이고 전하는 힘에 비례한다', () => {
    expect(surface('side', 1).sign).toBe(1);
    expect(surface('side', 1).count).toBe(FULL / 2);
    expect(change('along', 0.5)).toBe(change('along', 1) / 2);
  });
});

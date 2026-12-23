import { describe, it, expect } from 'vitest';
import { emph, emphKeep } from '../common/geom';

describe('emph', () => {
  it('focus 대상이면 강조색과 더 굵은 선', () => {
    const e = emph(['V'], 'V', 'var(--cc)', 2);
    expect(e.color).toBe('var(--accent)');
    expect(e.width).toBeGreaterThan(2);
  });
  it('focus 대상이 아니면 주어진 기본 색·굵기 그대로', () => {
    expect(emph(['I'], 'V', 'var(--cc)', 1.2)).toEqual({ color: 'var(--cc)', width: 1.2 });
    expect(emph(undefined, 'V', 'var(--pw)', 2.8)).toEqual({ color: 'var(--pw)', width: 2.8 });
  });
  it('emphKeep: 색은 두고 굵기만 바꾼다', () => {
    expect(emphKeep(['danger'], 'danger', 'var(--bad)', 2)).toEqual({ color: 'var(--bad)', width: 3.5 });
    expect(emphKeep([], 'danger', 'var(--bad)', 2)).toEqual({ color: 'var(--bad)', width: 2 });
  });
  it('기본값은 currentColor, 2', () => {
    expect(emph(undefined, 'V')).toEqual({ color: 'currentColor', width: 2 });
  });
});

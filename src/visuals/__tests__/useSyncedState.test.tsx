import { describe, it, expect } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useSyncedState } from '../common/useSyncedState';

describe('useSyncedState', () => {
  it('슬라이더로 바꾼 값을 지키다가, 부모 값이 바뀌면 그 값을 따라간다', () => {
    const { result, rerender } = renderHook(({ v }) => useSyncedState(v), { initialProps: { v: 1 } });
    act(() => result.current[1](5));
    rerender({ v: 1 });
    expect(result.current[0]).toBe(5);
    rerender({ v: 2 });
    expect(result.current[0]).toBe(2);
  });
});

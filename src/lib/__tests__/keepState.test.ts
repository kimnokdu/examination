import { describe, it, expect } from 'vitest';
import { forgetKeptStates, keepsStates, keepState, keptState } from '../keepState';

describe('keepState', () => {
  it('방문마다 따로 두고, 다시 저장하면 바뀐다', () => {
    keepState('a', 1);
    keepState('b', 2);
    keepState('a', 3);
    expect(keptState('a')).toBe(3);
    expect(keptState('b')).toBe(2);
    expect(keptState('c')).toBeUndefined();
  });
  it('열 개까지만 두고 오래된 것부터 버린다', () => {
    for (let i = 0; i < 10; i++) keepState(`v${i}`, i);
    keepState('v0', 'again');
    keepState('new', 1);
    expect(keptState('v1')).toBeUndefined();
    expect(keptState('v0')).toBe('again');
    expect(keptState('v2')).toBe(2);
  });
  it('되살릴 화면이 있는지 알려 준다', () => {
    expect(keepsStates()).toBe(false);
    keepState('a', 1);
    expect(keepsStates()).toBe(true);
    forgetKeptStates();
    expect(keepsStates()).toBe(false);
  });
});

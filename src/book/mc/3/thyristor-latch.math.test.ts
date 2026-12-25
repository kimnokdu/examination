import { describe, expect, it } from 'vitest';
import { latchState } from './thyristor-latch.math';

describe('사이리스터의 켜짐과 꺼짐', () => {
  it('펄스가 있어야 켜지고, 끊긴 뒤에 전압이 돌아와도 꺼진 채다', () => {
    expect(latchState(0.1, true).on).toBe(false);
    expect(latchState(0.25, true).on).toBe(true);
    expect(latchState(0.5, true)).toMatchObject({ gate: false, on: true, vAK: 0 });
    expect(latchState(0.7, true)).toMatchObject({ on: false, closed: false, iA: 0 });
    expect(latchState(0.9, true)).toMatchObject({ on: false, closed: true, vAK: 1 });
    expect(latchState(0.5, false)).toMatchObject({ on: false, vAK: 1 });
  });
});

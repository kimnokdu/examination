import { describe, expect, it } from 'vitest';
import { latchState, latchText } from './thyristor-latch.math';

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

describe('상태의 설명', () => {
  it('펄스를 주지 않으면 켜졌다거나 꺼진다고 하지 않는다', () => {
    for (let i = 0; i < 100; i++) expect(latchText(i / 100, false)).not.toMatch(/켜진다|꺼진다|꺼진 채|켜져 있다/);
    expect(latchText(0.7, false)).toContain('켜진 적이 없다');
  });
  it('펄스를 주면 켜짐, 유지, 꺼짐의 차례', () => {
    expect(latchText(0.1, true)).toContain('막고 있다');
    expect(latchText(0.25, true)).toContain('켜진다');
    expect(latchText(0.5, true)).toContain('계속 켜져');
    expect(latchText(0.7, true)).toContain('꺼진다');
    expect(latchText(0.9, true)).toContain('꺼진 채');
  });
});

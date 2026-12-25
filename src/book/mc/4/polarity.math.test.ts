import { describe, expect, it } from 'vitest';
import { facing, potentials, reading } from './polarity.math';

describe('극성시험', () => {
  it('이은 두 단자의 전위가 같고, 두 권선의 전압은 그대로다', () => {
    for (const k of ['sub', 'add'] as const) {
      const p = potentials(k, 220, 20);
      expect(p[facing(k)[0]]).toBe(p.U);
      expect(p.U - p.V).toBe(220);
      expect(p.u - p.v).toBe(20);
    }
  });
  it('마주 보는 단자를 이으면 감극성은 차, 가극성은 합을 읽는다', () => {
    expect(reading('sub', 220, 20)).toBe(200);
    expect(reading('add', 220, 20)).toBe(240);
    expect(reading('sub', 3300, 220)).toBe(3080);
    expect(reading('add', 3300, 220)).toBe(3520);
  });
});

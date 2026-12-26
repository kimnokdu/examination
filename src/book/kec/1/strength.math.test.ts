import { describe, expect, it } from 'vitest';
import { kN, lossPct, strengthOk } from './strength.math';

describe('접속부의 세기', () => {
  it('감소율 20 % 부터는 안 된다', () => {
    expect(lossPct(160)).toBe(20);
    expect(strengthOk(160, false)).toBe(false);
    expect(strengthOk(162, false)).toBe(true);
    expect(strengthOk(140, false)).toBe(false);
  });
  it('연결선 접속과 장력이 현저히 작은 곳에는 적용하지 않는다', () => {
    expect(strengthOk(140, true)).toBe(true);
  });
  it('kN 으로 적는다', () => {
    expect(kN(162)).toBe('16.2');
  });
});

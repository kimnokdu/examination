import { describe, expect, it } from 'vitest';
import { band, ROWS } from './volts.math';

describe('전차선로의 전압', () => {
  it('표의 값은 차례대로 커진다', () => {
    for (const r of Object.values(ROWS)) {
      const list = [r.dip ?? 0, r.min, r.nominal, r.max, r.peak, r.over];
      expect([...list].sort((a, b) => a - b)).toEqual(list);
    }
  });
  it('교류 50 kV 의 값은 25 kV 의 두 배다', () => {
    const [a, b] = [ROWS.ac25, ROWS.ac50];
    for (const k of ['dip', 'min', 'nominal', 'max', 'peak', 'over'] as const) expect(b[k]).toBe(a[k]! * 2);
  });
  it('띠의 경계는 영구와 최고 비영구에 든다', () => {
    expect(band('dc1500', 1800)).toBe('steady');
    expect(band('dc1500', 1900)).toBe('peak');
    expect(band('dc1500', 1950)).toBe('peak');
    expect(band('dc1500', 1960)).toBe('high');
    expect(band('dc1500', 890)).toBe('low');
    expect(band('ac25', 17500)).toBe('dip');
    expect(band('ac25', 19000)).toBe('steady');
    expect(band('ac25', 17000)).toBe('low');
  });
});

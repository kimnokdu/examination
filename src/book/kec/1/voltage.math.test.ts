import { describe, expect, it } from 'vitest';
import { judge, place, volt, VOLTS } from './voltage.math';

describe('KEC 111.1 전압의 구분', () => {
  it('저압의 윗값은 이하, 넘으면 고압이다', () => {
    expect(judge('ac', 1000).cls).toBe('저압');
    expect(judge('ac', 1001).cls).toBe('고압');
    expect(judge('dc', 1500).cls).toBe('저압');
    expect(judge('dc', 1501).cls).toBe('고압');
  });
  it('7 kV 까지가 고압이고 넘으면 특고압이다', () => {
    for (const k of ['ac', 'dc'] as const) {
      expect(judge(k, 7000)).toMatchObject({ cls: '고압', over7: false });
      expect(judge(k, 7001)).toMatchObject({ cls: '특고압', over7: true });
    }
  });
  it('교류와 직류가 갈리는 것은 1 kV 초과 1.5 kV 이하뿐이다', () => {
    for (const v of VOLTS) expect(judge('ac', v).cls !== judge('dc', v).cls).toBe(v > 1000 && v <= 1500);
  });
  it('눈금의 자리는 전압과 함께 오르고, 경계값은 아래 칸의 끝이다', () => {
    for (const k of ['ac', 'dc'] as const) {
      VOLTS.slice(1).forEach((v, i) => expect(place(k, v)).toBeGreaterThan(place(k, VOLTS[i])));
      expect(place(k, 7000)).toBe(2);
    }
    expect(place('ac', 1000)).toBe(1);
    expect(place('dc', 1500)).toBe(1);
  });
  it('단위를 붙인다', () => {
    expect([volt(999), volt(1000), volt(1501), volt(22900)]).toEqual(['999 V', '1 kV', '1.501 kV', '22.9 kV']);
  });
});

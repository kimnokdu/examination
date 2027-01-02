import { describe, expect, it } from 'vitest';
import { bandOf, dcLimit, gapVoltage, island, LOAD_KW, mayOmitReverseRelay, meets, needsMeter } from './link.math';

describe('계통 연계', () => {
  it('발전용량 합계의 줄은 500과 1,500에서 아래 줄에 든다', () => {
    expect(bandOf(500)?.id).toBe('small');
    expect(bandOf(501)?.id).toBe('middle');
    expect(bandOf(1500)?.id).toBe('middle');
    expect(bandOf(1501)?.id).toBe('large');
    expect(bandOf(19999)?.id).toBe('large');
    expect(bandOf(20000)).toBeNull();
  });
  it('동기화 조건은 셋을 모두 본다', () => {
    expect(meets('middle', 0.2, 5, 15).all).toBe(true);
    expect(meets('middle', 0.1, 4, 18)).toEqual({ df: true, dv: true, angle: false, all: false });
    expect(meets('small', 0.1, 4, 18).all).toBe(true);
  });
  it('전압 차는 위상각 차만으로도 생긴다', () => {
    expect(gapVoltage(0, 0)).toBe(0);
    expect(gapVoltage(10, 0)).toBeCloseTo(10);
    expect(gapVoltage(0, 20)).toBeCloseTo(200 * Math.sin((10 * Math.PI) / 180));
  });
  it('250 kVA 이상, 0.5 %, 역전력계전기 생략', () => {
    expect([needsMeter(249), needsMeter(250)]).toEqual([false, true]);
    expect(dcLimit(200)).toBeCloseTo(1);
    const ok = { renewable: true, sameSite: true, totalKw: 50, contractKw: 60, antiIsland: true };
    expect(mayOmitReverseRelay(ok)).toBe(true);
    for (const no of [{ renewable: false }, { sameSite: false }, { totalKw: 51 }, { contractKw: 50 }, { antiIsland: false }]) expect(mayOmitReverseRelay({ ...ok, ...no })).toBe(false);
  });
  it('단독운전 그림의 전력은 들어온 만큼 나간다', () => {
    for (const der of [30, 40]) for (const s of ['normal', 'island', 'split', 'reclose', 'back'] as const) {
      const r = island(s, der);
      expect(r.grid + r.der).toBe(r.load);
    }
    expect(island('normal', 30)).toMatchObject({ grid: 10, der: 30, load: LOAD_KW, volt: 100 });
    expect(island('island', 30)).toMatchObject({ grid: 0, load: 30, volt: 87 });
    expect(island('island', 40)).toMatchObject({ grid: 0, load: 40, volt: 100 });
    expect(island('split', 40)).toMatchObject({ load: 0, volt: 0 });
    expect(island('reclose', 30)).toMatchObject({ grid: 40, der: 0, volt: 100 });
  });
});

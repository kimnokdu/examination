import { describe, expect, it } from 'vitest';
import { DAYS, DURATION, durationFlow, HYDROGRAPH, MASS, MEAN, NAMED, storage } from './flow.math';

describe('유량곡선', () => {
  it('유황곡선은 같은 값을 큰 것부터 늘어놓은 것이다', () => {
    expect(DURATION).toHaveLength(DAYS);
    for (let i = 1; i < DAYS; i++) expect(DURATION[i]).toBeLessThanOrEqual(DURATION[i - 1]);
    expect(DURATION.reduce((s, q) => s + q, 0)).toBeCloseTo(HYDROGRAPH.reduce((s, q) => s + q, 0), 6);
    expect(Math.min(...HYDROGRAPH)).toBeGreaterThan(0);
  });
  it('풍수·평수·저수·갈수량 이상인 날은 그 날수만큼이다', () => {
    const q = NAMED.map((n) => durationFlow(n.days));
    NAMED.forEach((n, i) => expect(HYDROGRAPH.filter((v) => v >= q[i])).toHaveLength(n.days));
    expect([...q].sort((a, b) => b - a)).toEqual(q);
    expect(NAMED.map((n) => n.days)).toEqual([95, 185, 275, 355]);
  });
  it('적산유량의 끝은 평균 유량 × 1년이다', () => {
    expect(MASS[DAYS]).toBeCloseTo((MEAN * DAYS * 86400) / 1e6, 6);
  });
  it('저수 용량: 그만큼이면 모자라지 않고, 쓰는 양이 많을수록 커진다', () => {
    let before = 0;
    for (let q = 8; q <= 22; q++) {
      const s = storage(q);
      expect(s.size).toBeGreaterThan(before);
      before = s.size;
      expect(s.to).toBeLessThanOrEqual(DAYS);
      // 가득 채운 저수지로 시작해 날마다 셈하면 바닥이 0 에 닿을 뿐 그보다 내려가지 않는다
      let [store, low] = [s.size, s.size];
      for (let d = 0; d < 3 * DAYS; d++) { store = Math.min(s.size, store + ((HYDROGRAPH[d % DAYS] - q) * 86400) / 1e6); low = Math.min(low, store); }
      expect(low).toBeCloseTo(0, 6);
    }
    expect(storage(5).size).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';
import { applies, BUILDING_MAX, flowInsulation, OVER, RACK, RACK_MAX, room } from './ess.math';

describe('전기저장장치', () => {
  it('용량 경계는 초과다', () => {
    expect([applies('li', 20), applies('li', 20.5), applies('lead', 70), applies('lead', 75), applies('flow', 20), applies('flow', 25)]).toEqual([false, true, false, true, false, true]);
    expect([OVER.li, OVER.lead, OVER.flow]).toEqual([20, 70, 20]);
  });
  it('건물 안 랙의 수와 절연저항', () => {
    expect(BUILDING_MAX / RACK_MAX).toBe(12);
    expect(flowInsulation(800)).toBe(80000);
  });
  it('방의 크기는 간격과 랙을 더한 값이다', () => {
    for (const place of ['own', 'annex'] as const) {
      const r = room(place);
      expect(r.width).toBeCloseTo(2 * r.side + r.between + 2 * RACK.w);
      expect(r.depth).toBeCloseTo(r.back + RACK.d + r.front);
    }
    expect(room('own')).toMatchObject({ side: 1, back: 1, front: 1 });
    expect(room('annex')).toMatchObject({ side: 0.8, back: 0.8, front: 1, between: 1 });
  });
});

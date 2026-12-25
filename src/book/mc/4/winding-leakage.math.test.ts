import { describe, expect, it } from 'vitest';
import { ARRANGEMENTS, leakageEnergy, mmfProfile, peakMmf } from './winding-leakage.math';

describe('번갈아 감기', () => {
  it('두 권선의 양이 같아 끝에서 기자력이 0으로 돌아온다', () => {
    for (const list of Object.values(ARRANGEMENTS)) {
      const last = mmfProfile(list).at(-1)!;
      expect(last[0]).toBeCloseTo(1, 9);
      expect(last[1]).toBeCloseTo(0, 9);
    }
  });
  it('경계가 n 곳이면 최댓값은 1/n, 누설은 1/n²', () => {
    for (const n of [1, 2, 4] as const) {
      expect(peakMmf(ARRANGEMENTS[n])).toBeCloseTo(1 / n, 9);
      expect(leakageEnergy(ARRANGEMENTS[n]) / leakageEnergy(ARRANGEMENTS[1])).toBeCloseTo(1 / n ** 2, 9);
    }
  });
});

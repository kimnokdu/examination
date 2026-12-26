import { describe, expect, it } from 'vitest';
import { waveStats, type WaveShape } from './waveform.math';

const R2 = Math.SQRT2;
/** 본문의 표: 평균값, 실효값, 파형률, 파고율 */
const TABLE: Record<WaveShape, [number, number, number, number]> = {
  sine: [2 / Math.PI, 1 / R2, Math.PI / (2 * R2), R2],
  full: [2 / Math.PI, 1 / R2, Math.PI / (2 * R2), R2],
  half: [1 / Math.PI, 0.5, Math.PI / 2, 2],
  triangle: [0.5, 1 / Math.sqrt(3), 2 / Math.sqrt(3), Math.sqrt(3)],
  square: [1, 1, 1, 1],
  pulse: [0.5, 1 / R2, R2, R2],
};

describe('파형의 값', () => {
  it.each(Object.entries(TABLE))('%s: 수치적분이 식과 맞는다', (shape, [av, rms, form, crest]) => {
    const s = waveStats(shape as WaveShape);
    expect(s.average).toBeCloseTo(av, 4);
    expect(s.rms).toBeCloseTo(rms, 4);
    expect(s.formFactor).toBeCloseTo(form, 3);
    expect(s.crestFactor).toBeCloseTo(crest, 3);
  });
});

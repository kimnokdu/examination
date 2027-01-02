import { describe, expect, it } from 'vitest';
import { alarmed, ALLOWED } from './special.math';

describe('특수설비', () => {
  it('합성수지관은 가연성 먼지와 위험물에만 쓴다', () => {
    expect(Object.entries(ALLOWED).filter(([, w]) => w.pvc).map(([k]) => k)).toEqual(['dust', 'goods']);
    expect(Object.values(ALLOWED).every((w) => w.metal && w.cable)).toBe(true);
  });
  it('의료 IT 의 경보는 50 kΩ 까지 줄면', () => {
    expect([200, 51, 50, 10].map(alarmed)).toEqual([false, false, true, true]);
  });
});

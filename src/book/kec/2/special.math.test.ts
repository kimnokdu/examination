import { describe, expect, it } from 'vitest';
import { alarmed, ALLOWED, NO_CABTYRE } from './special.math';

describe('특수설비', () => {
  it('다섯 장소 가운데 합성수지관은 가연성 먼지와 위험물에서 쓴다. 그 셋의 케이블은 캡타이어를 뺀다', () => {
    expect(Object.entries(ALLOWED).filter(([, w]) => w.pvc).map(([k]) => k)).toEqual(['dust', 'goods']);
    expect(Object.entries(NO_CABTYRE).filter(([, v]) => v).map(([k]) => k)).toEqual(['dustX', 'gas', 'powder']);
    expect(Object.values(ALLOWED).every((w) => w.metal && w.cable)).toBe(true);
  });
  it('의료 IT 의 경보는 50 kΩ 까지 줄면', () => {
    expect([200, 51, 50, 10].map(alarmed)).toEqual([false, false, true, true]);
  });
});

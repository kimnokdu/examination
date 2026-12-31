import { describe, expect, it } from 'vitest';
import { R, SLEEVE, splice, STRIP, TAPE } from './splice.math';

describe('전선 접속의 차례', () => {
  it('벗기고, 끼우고, 누르고, 감는다', () => {
    expect(splice(0)).toMatchObject({ strip: 0, sleeve: false, crimp: 0, wrap: 0 });
    expect(splice(1)).toMatchObject({ strip: STRIP, sleeve: false, gap: 0.75 });
    expect(splice(2)).toMatchObject({ gap: 0, sleeve: true, crimp: 0 });
    expect(splice(3)).toMatchObject({ crimp: 1, wrap: 0 });
    expect(splice(4).wrap).toBe(1);
  });
  it('접속관은 벗긴 도체에 물리고 피복에 닿지 않는다', () => {
    expect(SLEEVE).toBeLessThan(STRIP);
  });
  it('테이프는 양쪽 피복에 겹치고 피복보다 바깥에 있다', () => {
    expect(TAPE).toBeGreaterThan(STRIP);
    expect(R.tape).toBeGreaterThan(R.insulation);
  });
  it('눌린 관도 심선 다발보다 굵다', () => {
    expect(splice(4).dent).toBeGreaterThan(R.strand * 3);
  });
});

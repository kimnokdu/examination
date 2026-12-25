import { describe, expect, it } from 'vitest';
import { LINES, sphereLines } from './sphere-image.scene';

/** 구 겉에서 끝난 가닥 */
const landed = (out: { length(): number }[][]) => out.slice(0, LINES).filter((l) => l[l.length - 1].length() < 1.001).length;

describe.each([1.4, 2, 2.8])('거리 %s a', (d) => {
  it('접지한 구에 닿는 가닥은 영상전하의 크기 a/d 만큼의 몫이다', () => {
    expect(Math.abs(landed(sphereLines(d, true).out) - LINES / d)).toBeLessThan(2);
  });
  it('접지하지 않은 구는 들어온 만큼 나간다', () => {
    const { out } = sphereLines(d, false);
    expect(landed(out)).toBeGreaterThan(0);
    expect(out.length - LINES).toBe(landed(out));
  });
});

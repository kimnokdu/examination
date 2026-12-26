import { describe, expect, it } from 'vitest';
import { loss, opened, ring } from './ring.math';

describe('환상선로', () => {
  const r = [0.1, 0.2, 0.2];
  it('전류의 법칙과, 한 바퀴의 전압강하 합이 0', () => {
    const { sections } = ring(r, [60, 40]);
    expect(sections[0] - sections[1]).toBeCloseTo(60, 10);
    expect(sections[1] - sections[2]).toBeCloseTo(40, 10);
    expect(sections.reduce((s, i, k) => s + i * r[k], 0)).toBeCloseTo(0, 10);
    expect(sections[0]).toBeCloseTo((60 * 0.4 + 40 * 0.2) / 0.5, 10);
  });
  it('닫으면 열었을 때보다 손실과 가장 큰 강하가 작다', () => {
    const [a, b] = [ring(r, [60, 40]), opened(r, [60, 40])];
    expect(loss(r, a.sections)).toBeLessThan(loss(r, b.sections));
    expect(Math.max(...a.drops)).toBeLessThan(Math.max(...b.drops));
    expect(b.sections[2]).toBe(0);
  });
});

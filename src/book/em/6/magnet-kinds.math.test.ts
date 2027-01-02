import { describe, expect, it } from 'vitest';
import { net } from './magnet-kinds.math';

describe('자성의 다섯 가지', () => {
  it('자계가 없으면 다섯 모두 합이 0 이다', () => {
    for (const k of ['dia', 'para', 'ferro', 'anti', 'ferri'] as const) expect(net(k, 0), k).toBe(0);
  });
  it('자계를 걸면 반자성만 반대이고, 크기는 반자성 < 반강자성 < 상자성 < 페리 < 강자성이다', () => {
    const [dia, anti, para, ferri, ferro] = (['dia', 'anti', 'para', 'ferri', 'ferro'] as const).map((k) => net(k, 1));
    expect(dia).toBeLessThan(0);
    expect(anti).toBeGreaterThan(-dia);
    expect(para).toBeGreaterThan(anti);
    expect(para).toBeLessThan(0.15);
    expect(ferri).toBeGreaterThan(2 * para);
    expect(ferro).toBeGreaterThan(ferri);
    expect(ferro).toBe(1);
  });
});

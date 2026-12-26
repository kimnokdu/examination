import { describe, expect, it } from 'vitest';
import { bed, DIVERT, divertHead, plan } from './head-types.math';

describe('낙차를 얻는 방식', () => {
  it('댐식의 낙차는 거의 댐이, 수로식은 거의 수로가 만든다', () => {
    const [c, d, b] = [plan('channel'), plan('dam'), plan('both')];
    expect(c.byChannel).toBeGreaterThan(c.byDam * 5);
    expect(d.byDam).toBeGreaterThan(d.byChannel * 3);
    expect(b.byDam).toBeGreaterThan(15);
    expect(b.byChannel).toBeGreaterThan(15);
    expect(b.byDam + b.byChannel).toBeGreaterThan(Math.max(d.byDam + d.byChannel, c.byDam + c.byChannel) - 1);
  });
  it('수로는 강바닥보다 위에 있고 발전소는 강바닥에 있다', () => {
    for (const k of ['channel', 'both'] as const) {
      const p = plan(k);
      expect(p.tank.y).toBeGreaterThan(bed(p.tank.x));
      expect(p.plant.y).toBe(bed(p.plant.x));
    }
  });
  it('유역변경식의 낙차는 두 골짜기의 높이 차다', () => {
    expect(divertHead()).toBe(74);
    expect(DIVERT.plant.y).toBeLessThan(DIVERT.dam.base);
  });
});

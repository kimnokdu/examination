import { describe, expect, it } from 'vitest';
import { field, flux, LAYERS, lines, solve, type Shape } from './shield-shell.math';

const single = (mu: number, a: number, b: number) => (4 * mu * b * b) / ((mu + 1) ** 2 * b * b - (mu - 1) ** 2 * a * a);

describe('원통 껍질의 자기차폐', () => {
  it('한 겹은 식과 같고, 비투자율 1 이면 막지 못한다', () => {
    for (const mu of [1, 10, 100, 1000]) {
      expect(solve('thick', mu).ratio).toBeCloseTo(single(mu, 1, 1.6), 10);
      expect(solve('thin', mu).ratio).toBeCloseTo(single(mu, 1.4, 1.6), 10);
    }
    expect(solve('double', 1).ratio).toBeCloseTo(1, 10);
  });
  it('비투자율이 크면 두꺼울수록, 아주 크면 두 겹이 잘 막는다', () => {
    expect(solve('thick', 100).ratio).toBeLessThan(solve('thin', 100).ratio);
    expect(solve('double', 1000).ratio).toBeLessThan(solve('thick', 1000).ratio);
  });
  it('경계에서 접선의 H 와 법선의 B 가 이어진다', () => {
    for (const shape of ['thick', 'double'] as Shape[]) {
      const { regions } = solve(shape, 100);
      for (const [r, mu, inner] of LAYERS[shape].flatMap(([a, b]) => [[a, 100, 1], [b, 1, 100]])) {
        const [c, s] = [Math.cos(0.7), Math.sin(0.7)];
        const at = (rr: number) => { const [x, z] = field(regions, rr * c, rr * s); return { n: x * c + z * s, t: -x * s + z * c }; };
        const [i, o] = [at(r - 1e-9), at(r + 1e-9)];
        expect(o.t).toBeCloseTo(i.t, 6);
        expect(o.n * mu).toBeCloseTo(i.n * inner, 5);
      }
    }
  });
  it('그린 선은 자속선의 값이 거의 일정하고, 잘 막을 때는 속에 들어가지 않는다', () => {
    for (const shape of ['thin', 'thick', 'double'] as Shape[]) for (const mu of [1, 10, 100, 1000]) {
      const { regions } = solve(shape, mu);
      for (const l of lines(regions)) {
        const want = flux(regions, ...l[0]);
        for (const p of l) expect(Math.abs(flux(regions, ...p) - want), `${shape} ${mu}`).toBeLessThan(0.08);
        if (mu >= 100) expect(l.every(([x, z]) => Math.hypot(x, z) > 0.99), `${shape} ${mu} ${l[0][1]}`).toBe(true);
      }
    }
  });
});

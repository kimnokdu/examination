import { describe, expect, it } from 'vitest';
import { arrows, C, ELECTRODES, LOG, net, R0, spot, stepOf, WIRE, type Layout } from './net.math';

const sub = (p: number[], q: number[]) => [p[0] - q[0], p[1] - q[1]];
const len = (p: number[]) => Math.hypot(p[0], p[1]);

describe.each<Layout>(['line', 'pair', 'corner'])('%s', (layout) => {
  it('두 무리의 선은 직각이고 간격을 같게 나누면 작은 칸은 네모다', () => {
    const h = 1e-5;
    for (const [u, v] of [[0.7, 0.9], [1.6, 2.2], [0.3, -1.4]]) {
      const du = sub(spot(layout, u + h, v), spot(layout, u - h, v));
      const dv = sub(spot(layout, u, v + h), spot(layout, u, v - h));
      expect((du[0] * dv[0] + du[1] * dv[1]) / (len(du) * len(dv))).toBeCloseTo(0, 6);
      expect(len(du) / len(dv)).toBeCloseTo(1, 6);
    }
  });
  it('모든 점이 수다', () => {
    for (const fine of [0, 1, 2]) {
      const { a, b } = net(layout, fine);
      for (const p of [...a, ...b].flat()) expect(p.every(Number.isFinite), `${p}`).toBe(true);
      for (const swap of [false, true]) for (const x of arrows(layout, fine, swap)) expect([...x.at, ...x.to].every(Number.isFinite)).toBe(true);
    }
  });
});

it('도선과 바깥 도체의 자리가 간격마다의 선과 겹친다', () => {
  for (const fine of [0, 1, 2]) {
    expect((LOG / stepOf('line', fine)) % 1).toBeCloseTo(0, 9);
    expect((WIRE / stepOf('pair', fine)) % 1).toBeCloseTo(0, 9);
  }
  expect(len(spot('line', LOG, 1)) / R0).toBeCloseTo(Math.exp(LOG), 9);
});

it('맞바꾼 모서리의 전극은 세 간격의 선 위에 있고, 전극에 닿는 칸도 네모다', () => {
  for (const fine of [0, 1, 2]) {
    const d = stepOf('corner', fine);
    for (const v of ELECTRODES) expect(Math.abs(v % d)).toBe(0);
    // 전극 안쪽의 첫 등전위선까지가 한 간격이다
    const levels = net('corner', fine).b.map(([[x, y]]) => x * x - y * y).filter((v) => v > ELECTRODES[0] - 1e-6 && v < ELECTRODES[1] + 1e-6);
    expect(levels[0]).toBeCloseTo(ELECTRODES[0], 9);
    expect(levels[levels.length - 1]).toBeCloseTo(ELECTRODES[1], 9);
    levels.slice(1).forEach((v, i) => expect(v - levels[i]).toBeCloseTo(d, 9));
  }
});

it('두 선전하의 v 가 같은 선은 두 전하를 지난다', () => {
  expect(spot('pair', 20, 1)[0]).toBeCloseTo(C, 6);
  expect(spot('pair', -20, 1)[0]).toBeCloseTo(-C, 6);
  // u 는 두 거리의 비의 로그다
  const [x, y] = spot('pair', 0.8, 2);
  expect(Math.log(Math.hypot(x + C, y) / Math.hypot(x - C, y))).toBeCloseTo(0.8, 9);
});

it('원래의 화살표는 u 가 전위일 때 낮은 쪽을 향한다', () => {
  const u = ([x, y]: number[]) => 2 * x * y;
  for (const a of arrows('corner', 1, false)) expect(u(a.to)).toBeLessThan(u(a.at));
  const pairU = ([x, y]: number[]) => Math.log(Math.hypot(x + C, y) / Math.hypot(x - C, y));
  for (const a of arrows('pair', 1, false)) expect(pairU(a.to)).toBeLessThan(pairU(a.at));
  for (const a of arrows('line', 1, false)) expect(len(a.to)).toBeGreaterThan(len(a.at));
});

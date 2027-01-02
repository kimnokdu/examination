import { expect, it } from 'vitest';
import { cross } from '../5/current.math';
import type { Vec } from '../5/current.math';
import { across, coaxZ, DROP, energyPath, fields, HALF_GAP, hCircle, level, pairZ, reflection, spread, swr, WIRE } from './line.math';

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const SPOTS = [[0, 0], [0, 0.6], [0.65, 0.5], [-0.4, -1], [2, 0.3]];

it('E, H, P 는 서로 직각이고 E × H = P 의 오른나사를 이룬다', () => {
  for (const [y, z] of SPOTS) for (const sign of [1, -1] as const) for (const lossy of [false, true]) {
    const { E, H, P } = fields(y, z, sign, lossy);
    expect(dot(E, H)).toBeCloseTo(0, 10);
    expect(dot(E, P)).toBeCloseTo(0, 10);
    expect(dot(H, P)).toBeCloseTo(0, 10);
    // 세 벡터의 삼중곱이 양이면 오른손 좌표계의 차례다
    expect(dot(cross(E, H), P)).toBeGreaterThan(0);
  }
});
it('가운데에서는 E 가 아래, H 가 뒤, P 가 부하 쪽이다. 전원을 뒤집으면 E 와 H 만 뒤집힌다', () => {
  const a = fields(0, 0, 1, false);
  expect(a.E[1]).toBeLessThan(0); expect(a.H[2]).toBeLessThan(0); expect(a.P[0]).toBeGreaterThan(0);
  for (const [y, z] of SPOTS) for (const lossy of [false, true]) {
    const [p, m] = [fields(y, z, 1, lossy), fields(y, z, -1, lossy)];
    for (let i = 0; i < 3; i++) { expect(m.E[i]).toBeCloseTo(-p.E[i], 10); expect(m.H[i]).toBeCloseTo(-p.H[i], 10); expect(m.P[i]).toBeCloseTo(p.P[i], 10); }
  }
});
it('저항이 있으면 두 전선으로 에너지가 들어가고, 1 m 에 들어가는 전력이 E_x × I 다', () => {
  for (const c of [HALF_GAP, -HALF_GAP]) {
    const n = 2000;
    let inflow = 0;
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n;
      const { P } = fields(c + WIRE * Math.cos(t), WIRE * Math.sin(t), 1, true);
      inflow -= (P[1] * Math.cos(t) + P[2] * Math.sin(t)) * WIRE * ((2 * Math.PI) / n);
    }
    // 이 눈금에서 전류는 I = 2π(H = I/2πr), 겉의 전계는 DROP
    expect(inflow / (2 * Math.PI * DROP)).toBeCloseTo(1, 1);
  }
});
it('저항이 없으면 에너지는 곧게 가고, 있으면 전선으로 휘어 들어가는 길이 생긴다', () => {
  const straight = energyPath(0.3, 0.5, false, -2, 2);
  expect(straight.at(-1)![1]).toBeCloseTo(0.3, 6);
  const bent = energyPath(0.8, 0.2, true, -2.5, 2.5);
  const end = bent.at(-1)!;
  expect(Math.hypot(end[1] - HALF_GAP, end[2])).toBeLessThan(WIRE);
});
it('자력선의 원 위에서는 전위가 같고 H 는 원을 따라간다', () => {
  for (const c of [0.9, -1.6]) {
    const { y, r } = hCircle(c);
    for (const t of [0.3, 2, 4]) {
      const [py, pz] = [y + r * Math.cos(t), r * Math.sin(t)];
      expect(level(py, pz) * Math.log((2 * HALF_GAP) / WIRE)).toBeCloseTo(c, 8);
      expect(dot(fields(py, pz, 1, false).H, [0, Math.cos(t), Math.sin(t)])).toBeCloseTo(0, 8);
    }
  }
  expect(across(0, 0, 1)[1]).toBeLessThan(0);
});
it('무왜 조건(g = 1)이면 감쇠와 속도가 주파수에 관계없고, 아니면 바뀐다', () => {
  for (const w of [0.1, 1, 10]) { expect(spread(1, w).a).toBeCloseTo(1, 9); expect(spread(1, w).v).toBeCloseTo(1, 9); }
  expect(spread(0, 0.1).v).toBeLessThan(0.5);
  expect(spread(0, 100).a).toBeCloseTo(0.5, 3);
  expect(spread(2, 0.001).a).toBeCloseTo(Math.sqrt(2), 3);
  expect(spread(0, 100).v).toBeCloseTo(1, 3);
});
it('반사계수, 정재파비, 특성임피던스', () => {
  expect(reflection(150, 50)).toBeCloseTo(0.5, 12);
  expect(swr(reflection(150, 50))).toBeCloseTo(3, 12);
  expect(swr(reflection(25, 50))).toBeCloseTo(2, 12);
  // L/C 에서 바로: Z0 = √(L/C)
  const [mu, eps] = [4e-7 * Math.PI, 8.855e-12];
  const L = (mu / (2 * Math.PI)) * Math.log(4);
  const C = (2 * Math.PI * eps * 2.25) / Math.log(4);
  expect(coaxZ(2.25, 4) / Math.sqrt(L / C)).toBeCloseTo(1, 2);
  expect(pairZ(1, 10)).toBeCloseTo(2 * coaxZ(1, 10), 12);
  expect(pairZ(1, Math.E)).toBeCloseTo(120, 12);
});

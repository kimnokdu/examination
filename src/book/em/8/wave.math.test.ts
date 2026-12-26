import { expect, it } from 'vitest';
import { cross } from '../5/current.math';
import { C, ETA0, eta, fieldH, flowG, lines, lobe, speed, upward, wave } from './wave.math';

const [MU0, EPS0] = [4e-7 * Math.PI, 1 / (4 * Math.PI * 9e9)];
const d = 1e-5;
it('속도와 고유임피던스는 ε, μ 로 바로 셈한 값과 같다', () => {
  for (const [e, m] of [[1, 1], [4, 1], [1, 4], [2.25, 4]]) {
    expect(speed(e, m) / (1 / Math.sqrt(EPS0 * e * MU0 * m))).toBeCloseTo(1, 9);
    expect(eta(e, m) / Math.sqrt((MU0 * m) / (EPS0 * e))).toBeCloseTo(1, 9);
  }
  expect(speed(4, 1)).toBe(1.5e8);
  expect(eta(4, 1)).toBeCloseTo(60 * Math.PI, 9);
});
it('E × H 는 나아가는 쪽이고, E 를 뒤집거나 방향을 뒤집어도 맞다', () => {
  for (const dir of [1, -1]) for (const e of [1, -0.6]) {
    const s = cross([0, e, 0], fieldH([0, e, 0], dir));
    expect(Math.sign(s[0])).toBe(dir);
    expect(s[1]).toBeCloseTo(0, 12); expect(s[2]).toBeCloseTo(0, 12);
  }
  // 오른쪽으로 가고 E 가 위면 H 는 앞쪽
  expect(fieldH([0, 1, 0], 1)[2]).toBe(1);
});
it('같은 위상의 E 와 H 가 두 회전 방정식을 만족한다', () => {
  // 파장과 주기를 정하고 E_y = cos, H_z = dir·E/η 를 미분한다
  const [f, dir] = [1e8, -1]; const l = C / f;
  const E = (x: number, t: number) => wave(x, t * f, dir, l);
  const H = (x: number, t: number) => fieldH([0, E(x, t), 0], dir)[2] / ETA0;
  const [x, t] = [0.37 * l, 0.21 / f]; const [hx, ht] = [l * d, d / f];
  const Ex = (E(x + hx, t) - E(x - hx, t)) / (2 * hx); const Et = (E(x, t + ht) - E(x, t - ht)) / (2 * ht);
  const Hx = (H(x + hx, t) - H(x - hx, t)) / (2 * hx); const Ht = (H(x, t + ht) - H(x, t - ht)) / (2 * ht);
  expect(Ex / (-MU0 * Ht)).toBeCloseTo(1, 5); // rot E 의 z 성분 = ∂E_y/∂x = −μ ∂H_z/∂t
  expect(-Hx / (EPS0 * Et)).toBeCloseTo(1, 5); // rot H 의 y 성분 = −∂H_z/∂x = ε ∂E_y/∂t
});
it('시간이 가면 마루가 나아가는 쪽으로 옮겨 간다', () => {
  for (const dir of [1, -1]) expect(wave(dir * 0.25 * 2, 0.25, dir, 2)).toBeCloseTo(1, 12);
});
it('안테나의 전기력선: 가까이에서는 쌍극자, 선 위에서는 값이 같다', () => {
  // 가까이에서 g ≈ cos(2πq)/ρ 이면 r ∝ sin²θ 인 쌍극자의 전기력선이다
  expect(flowG(0.01, 0) * 0.01).toBeCloseTo(1, 3);
  expect(upward(0.01, 0)).toBeLessThan(0); // 위로 향한 쌍극자의 옆에서는 전계가 아래로 향한다
  for (const level of [0.4, -0.4]) for (const l of lines(level, 0.3, 0.4, 20)) for (const [rho, th] of l) expect(Math.sin(th) ** 2 * flowG(rho, 0.3)).toBeCloseTo(level, 2);
});
it('멀리서는 한 주기에 한 파장씩 나아가고, 축 쪽으로는 방사하지 않는다', () => {
  // ρ 가 크면 g 의 모양이 2π 만큼 옮겨 간다
  for (const r of [40, 43]) expect(flowG(r + 2 * Math.PI * 0.4, 0.4)).toBeCloseTo(flowG(r, 0), 2);
  expect(lobe(0)).toBe(0); expect(lobe(90)).toBe(1); expect(lobe(30)).toBeCloseTo(0.5, 12);
});

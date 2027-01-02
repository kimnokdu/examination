import { expect, it } from 'vitest';
import { cross } from '../5/current.math';
import { airFit, breakdown, ME, orbit, PD_FIT, PD_MIN, period, QE, R0, radius, speed, speedExact, TURNS, V_MIN } from './charged.math';

it('가속 전압과 속도: eV = ½mv², 100 V 에 약 5.93×10⁶ m/s', () => {
  expect(0.5 * ME * speed(100) ** 2).toBeCloseTo(QE * 100, 25);
  expect(speed(1) / 5.93e5).toBeCloseTo(1, 3);
  expect(speed(1e4) / speedExact(1e4)).toBeCloseTo(1.015, 3);
});
it('반지름은 속도에 비례하고 주기는 속도에 관계없다', () => {
  expect(radius(2e6, 0.01) / radius(1e6, 0.01)).toBeCloseTo(2, 12);
  expect((2 * Math.PI * radius(3e6, 0.01)) / 3e6 / period(0.01)).toBeCloseTo(1, 12);
});
it('그림의 궤도는 F = q v×B 를 만족한다(B = +z)', () => {
  const d = 1e-5;
  for (const q of [1, -1] as const) for (const v of [0.5, 1, 2]) for (const deg of [70, 90]) for (const tau of [0.4, 2, 5]) {
    const now = orbit(tau, q, v, deg);
    const [a, b] = [orbit(tau - d, q, v, deg), orbit(tau + d, q, v, deg)];
    const f = cross(now.vel, [0, 0, 1]).map((c) => c * q);
    for (let i = 0; i < 3; i++) {
      expect((b.at[i] - a.at[i]) / (2 * d)).toBeCloseTo(now.vel[i], 6);
      expect((b.vel[i] - a.vel[i]) / (2 * d)).toBeCloseTo(f[i], 6);
      expect(now.force[i]).toBeCloseTo(f[i], 10);
    }
  }
});
it('전자는 반시계(위로 먼저), 양전하는 시계 방향으로 돈다', () => {
  for (const tau of [0.5, 2, 4]) {
    for (const [q, turn] of [[-1, 1], [1, -1]] as const) {
      const { at, vel } = orbit(tau, q, 1, 90);
      const center = [0, -q * R0, 0];
      expect(Math.sign((at[0] - center[0]) * vel[1] - (at[1] - center[1]) * vel[0])).toBe(turn);
      expect(Math.hypot(at[0] - center[0], at[1] - center[1])).toBeCloseTo(R0, 10);
    }
  }
  expect(orbit(0.3, -1, 1, 90).at[1]).toBeGreaterThan(0);
});
it('한 바퀴 뒤에는 빠르기와 관계없이 축 위의 처음 자리로 온다', () => {
  for (const v of [0.5, 2]) { const p = orbit(2 * Math.PI, -1, v, 90).at; expect(p[0]).toBeCloseTo(0, 10); expect(p[1]).toBeCloseTo(0, 10); }
  expect(orbit(TURNS * 2 * Math.PI, -1, 2, 70).at[2]).toBeLessThan(3);
});
it('파셴 곡선: 최솟값 330 V, 같은 pd 는 같은 전압, 왼쪽 끝은 셈하지 않는다', () => {
  expect(breakdown(PD_MIN)).toBeCloseTo(V_MIN, 9);
  expect(breakdown(PD_MIN * 0.9)!).toBeGreaterThan(V_MIN);
  expect(breakdown(PD_MIN * 1.1)!).toBeGreaterThan(V_MIN);
  expect(breakdown(2 * 4)).toBeCloseTo(breakdown(8 * 1)!, 12);
  expect(breakdown(0.2)).toBeNull();
});
it('파셴 곡선의 오른쪽은 공기의 값에 가깝고 이음점에서 꺾이지 않으며 골짜기 오른쪽에서 늘 오른다', () => {
  for (const [pd, volt] of [[6.4, 640], [12.8, 990], [51.2, 2600], [102.4, 4400]]) expect(breakdown(pd)! / volt).toBeCloseTo(1, 1);
  // 1기압(101.325 kPa), 1 cm 틈에서 약 30 kV
  expect(airFit(1013.25) / 1000).toBeCloseTo(30.3, 1);
  const slope = (pd: number) => Math.log(breakdown(pd * 1.0001)! / breakdown(pd / 1.0001)!) / Math.log(1.0001 ** 2);
  for (const at of [PD_MIN, PD_FIT]) {
    expect(breakdown(at * (1 - 1e-9))! / breakdown(at * (1 + 1e-9))!).toBeCloseTo(1, 6);
    expect(slope(at * 0.999)).toBeCloseTo(slope(at * 1.001), 2);
  }
  for (let pd = PD_MIN * 1.01; pd < 150; pd *= 1.05) expect(breakdown(pd * 1.05)!).toBeGreaterThan(breakdown(pd)!);
});

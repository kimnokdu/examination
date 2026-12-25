import { expect, it } from 'vitest';
import { cross } from './current.math';
import { hallPush, neck, nowOf, pairForce, pressure, shown, SPEED, SPIRAL, spiral, squeeze, wireForce, wireWay } from './force.math';

it('자속밀도가 오른쪽, 전류가 앞이면 힘은 위. 크기는 sin θ', () => {
  expect(wireForce(90, 1)[1]).toBeCloseTo(1);
  expect(wireForce(90, -1)[1]).toBeCloseTo(-1);
  expect(wireForce(30, 1)[1]).toBeCloseTo(0.5);
  expect(Math.hypot(...wireForce(0, 1))).toBeCloseTo(0);
  expect(Math.hypot(...wireWay(37, 1))).toBeCloseTo(1);
});
it('나란한 두 전류: 같은 방향은 끌고 반대 방향은 밀며 2 I₁I₂/d × 10⁻⁷', () => {
  const same = pairForce(100, 100, 0.1);
  expect(same.B[2]).toBeLessThan(0); // 오른쪽 도선 자리에서 뒤로 들어간다
  expect(same.onRight[0]).toBeCloseTo(-0.02, 9);
  expect(same.onLeft[0]).toBeCloseTo(0.02, 9);
  const opposite = pairForce(100, -100, 0.2);
  expect(opposite.onRight[0]).toBeCloseTo(0.01, 9);
  expect(opposite.onLeft[0]).toBeCloseTo(-0.01, 9);
});
it('도는 전하: 힘은 늘 도는 축을 향하고 속도와 직각이며, 가속도와 같은 쪽이다. 빠르기는 그대로다', () => {
  for (const sign of [1, -1] as const) for (const angle of [0, 40, 90]) for (const t of [0, 1.3, 5]) {
    const { at, v, force } = spiral(t, angle, sign);
    const h = 1e-4;
    const [a, b] = [spiral(t - h, angle, sign), spiral(t + h, angle, sign)];
    const w = (2 * Math.PI) / SPIRAL.period;
    for (let i = 0; i < 3; i++) {
      expect((b.at[i] - a.at[i]) / (2 * h)).toBeCloseTo(v[i], 5);
      expect((b.v[i] - a.v[i]) / (2 * h)).toBeCloseTo(w * force[i], 5);
    }
    expect(force[0]).toBeCloseTo(0);
    expect(at[1] * force[1] + at[2] * force[2]).toBeLessThanOrEqual(1e-12);
    expect(Math.hypot(...v)).toBeCloseTo(SPEED, 9);
  }
});
it('전하는 그림 안에 머문다. 60° 보다 크면 두 바퀴를 다 그린다', () => {
  for (let a = 0; a <= 90; a += 10) for (let t = 0; t < 8; t += 0.1) expect(Math.abs(spiral(nowOf(t, a), a, 1).at[0])).toBeLessThanOrEqual(2.7001);
  expect(shown(60)[1]).toBeCloseTo(8);
});
it('홀 효과: 전하의 부호와 관계없이 같은 쪽(위)으로 밀린다', () => {
  expect(hallPush(1)[1]).toBeCloseTo(1);
  expect(hallPush(-1)[1]).toBeCloseTo(1);
  expect(cross([1, 0, 0], [0, 0, -1])[1]).toBeCloseTo(1);
});
it('핀치: 겉에서 축까지 힘을 더하면 축의 압력이다. 목은 0.3 까지 가늘어졌다가 끊긴다', () => {
  const [I, a, n] = [1000, 0.02, 2000];
  let sum = 0;
  for (let i = 0; i < n; i++) sum += (squeeze(I, a, ((i + 0.5) * a) / n) * a) / n;
  expect(sum / pressure(I, a)).toBeCloseTo(1, 6);
  expect(neck(0)).toBe(1);
  expect(neck(0.6499)).toBeCloseTo(0.3, 2);
  expect(neck(0.7)).toBeNull();
});

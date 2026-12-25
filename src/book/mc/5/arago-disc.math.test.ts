import { expect, it } from 'vitest';
import { cross, current, force, forceLength } from './arago-disc.math';

it('자석 밑의 전류는 바깥쪽이다', () => {
  const [x, y, z] = current(0.4);
  expect(x).toBeGreaterThan(0);
  expect(Math.hypot(y, z)).toBeCloseTo(0);
});
it('힘은 자석이 가는 쪽이다', () => {
  const magnet = cross([0, 1, 0], [1, 0, 0]); // 자석이 x축 위에 있을 때의 속도 방향
  const f = force(0.4);
  expect(f[0] * magnet[0] + f[2] * magnet[2]).toBeGreaterThan(0);
  expect(cross(f, magnet).every((v) => Math.abs(v) < 1e-12)).toBe(true);
});
it('뒤처지지 않으면 전류도 힘도 없고, 뒤처질수록 커진다', () => {
  expect(Math.hypot(...current(0))).toBe(0);
  expect(forceLength(0)).toBe(0);
  expect(Math.hypot(...force(1))).toBeCloseTo(2 * Math.hypot(...force(0.5)));
});

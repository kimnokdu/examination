import { expect, it } from 'vitest';
import { output, response } from './generator-output.math';

it('두 상차각의 출력이 같고 리액턴스가 반이면 출력이 두 배다', () => {
  expect(output(0, 4)).toBe(0);
  expect(output(180, 4)).toBeCloseTo(0);
  expect(output(30, 4)).toBeCloseTo(18);
  expect(output(150, 4)).toBeCloseTo(18);
  expect(output(90, 4)).toBeCloseTo(36);
  expect(output(90, 2)).toBeCloseTo(72);
});

it('역률각의 부호에 따라 전압이 반대로 움직이고 자동 조정하면 기준으로 돌아온다', () => {
  for (const sign of [-1, 1]) {
    expect(response(0, sign, true)).toEqual({ e: 1, v: 1 });
    const fixed = response(9, sign, false);
    expect(fixed.v).toBeCloseTo(Math.sqrt(0.96) - sign * 0.15);
    let error = Math.abs(fixed.v - 1);
    for (let i = 10; i <= 90; i++) {
      const { v, e } = response(i / 10, sign, true);
      expect(e ** 2).toBeCloseTo((v + sign * 0.15) ** 2 + 0.2 ** 2, 10);
      expect(Math.abs(v - 1)).toBeLessThanOrEqual(error + 1e-10);
      error = Math.abs(v - 1);
    }
    expect(error).toBeLessThan(0.0001);
  }
});

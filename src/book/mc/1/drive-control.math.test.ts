import { expect, it } from 'vitest';
import { controls, starting } from './drive-control.math';

it('저항을 모두 빼기까지 전류는 40 A다', () => {
  for (let k = 0; k <= 100; k++) {
    const p = starting(k / 100);
    expect(p.E + p.current * (0.5 + p.extra)).toBeCloseTo(220);
    expect(p.N).toBeCloseTo(k * 10);
  }
  expect(starting(0).direct).toBe(440);
  expect(starting(1).extra).toBe(0);
});
it('같은 토크에서 전압과 저항의 감속 폭은 같고 약계자에서는 전류가 는다', () => {
  for (let k = 0; k <= 10; k++) {
    const [v, r, f] = controls(k / 10);
    expect(v.N).toBeCloseTo(r.N);
    expect(r.heat).toBeCloseTo(k * 100);
    expect(f.I * (1 - k / 20)).toBeCloseTo(10);
    expect(f.N).toBeLessThanOrEqual(2100);
  }
  expect(controls(1).map(p => p.N)).toEqual([575, 575, 2100]);
});

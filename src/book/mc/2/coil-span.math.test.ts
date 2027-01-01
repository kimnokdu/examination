import { expect, it } from 'vitest';
import { RAD } from './sync-machine.math';
import { sides, spanFactor, spreadFactor } from './coil-span.math';

it('두 홈의 벡터 합과 전절 기준의 권선계수', () => {
  expect(spreadFactor(1)).toBe(1);
  expect(spreadFactor(2)).toBeCloseTo(Math.hypot(1 + Math.sqrt(3) / 2, 0.5) / 2);
  expect(spreadFactor(2) * spanFactor(5)).toBeCloseTo(0.933013, 6);
});

it('돌아오는 도체의 기전력을 빼면 홀수차별 단절계수가 나온다', () => {
  for (const n of [1, 3]) for (const width of [4, 5, 6]) {
    const { sum } = sides(width, n);
    let peak = 0;
    for (let deg = 0; deg <= 360; deg++) {
      const t = deg * RAD;
      expect(sum(t)).toBeCloseTo((Math.sin(n * t) - Math.sin(n * (t - width * Math.PI / 6))) / 2, 10);
      peak = Math.max(peak, Math.abs(sum(t)));
    }
    expect(peak).toBeCloseTo(spanFactor(width, n), 10);
  }
  expect(spanFactor(4, 3)).toBeCloseTo(0);
});

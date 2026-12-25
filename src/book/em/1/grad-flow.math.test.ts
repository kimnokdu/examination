import { describe, expect, it } from 'vitest';
import { age, grad, height, reach, slide, SPRINGS } from './grad-flow.math';

describe('기울기', () => {
  it('식으로 낸 기울기가 높이를 조금 옮겨 잰 값과 같다', () => {
    const h = 1e-5;
    for (const [x, y] of [[1, 0.5], [-1.5, 1], [0, 0]]) {
      expect((height(x + h, y) - height(x - h, y)) / (2 * h)).toBeCloseTo(grad(x, y)[0]);
      expect((height(x, y + h) - height(x, y - h)) / (2 * h)).toBeCloseTo(grad(x, y)[1]);
    }
    expect(Math.hypot(...grad(1, 0.5))).toBeCloseTo(2 * Math.SQRT2);
  });
  it('물은 기울기의 반대로, 빠르기는 기울기만큼 흐른다', () => {
    const [x, y] = slide(0.5, 0.3, 0.2);
    const [x2, y2] = slide(0.5, 0.3, 0.2001);
    expect((x2 - x) / 0.0001).toBeCloseTo(-grad(x, y)[0], 2);
    expect((y2 - y) / 0.0001).toBeCloseTo(-grad(x, y)[1], 2);
  });
  it('모든 물길의 시간이 같은 빠르기로 간다', () => {
    const span = Math.max(...SPRINGS.map(([x, y]) => reach(x, y)));
    for (const [x, y] of SPRINGS) {
      const life = reach(x, y);
      expect(age(0.01, 0, 0, span, life)! - age(0, 0, 0, span, life)!).toBeCloseTo(0.01 * span);
    }
    expect(age(0.9, 0, 0, span, span / 2)).toBeNull();
  });
  it('모든 물방울이 바깥 타원까지 간다', () => {
    for (const [x0, y0] of SPRINGS) {
      const [x, y] = slide(x0, y0, reach(x0, y0));
      expect(x * x + 2 * y * y).toBeCloseTo(9, 3);
    }
  });
});

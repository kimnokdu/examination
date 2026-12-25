import { describe, expect, it } from 'vitest';
import { curl, divergence, move, square, velocity, type Flow } from './div-curl.math';

const FLOWS: Flow[] = ['source', 'spin', 'shear', 'vortex'];
const area = (p: [number, number][]) => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + (x * v - u * y) / 2; }, 0);

describe('발산과 회전', () => {
  it('식으로 적은 값이 흐름을 조금 옮겨 잰 값과 같다', () => {
    const h = 1e-5;
    const [x, y] = [0.7, 0.3];
    for (const f of FLOWS) {
      const dx = [0, 1].map((i) => (velocity(f, x + h, y)[i] - velocity(f, x - h, y)[i]) / (2 * h));
      const dy = [0, 1].map((i) => (velocity(f, x, y + h)[i] - velocity(f, x, y - h)[i]) / (2 * h));
      expect(dx[0] + dy[1]).toBeCloseTo(divergence(f));
      expect(dx[1] - dy[0]).toBeCloseTo(curl(f));
    }
  });
  it('옮긴 길의 빠르기가 흐름과 같다', () => {
    for (const f of FLOWS) {
      const a = move(f, 0.7, 0.3, 1);
      const b = move(f, 0.7, 0.3, 1.0001);
      velocity(f, ...a).forEach((v, i) => expect((b[i] - a[i]) / 0.0001).toBeCloseTo(v, 2));
    }
  });
  it('물감 조각의 넓이는 발산이 있을 때만 는다', () => {
    const start = square(0.8, 0.2, 0.2, 64);
    for (const f of FLOWS) {
      const after = start.map((p) => move(f, ...p, 2));
      expect(area(after) / area(start)).toBeCloseTo(Math.exp(divergence(f) * 2), 2);
    }
  });
});

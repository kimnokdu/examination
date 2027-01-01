import { expect, it } from 'vitest';
import { probe, rays, sweep } from './branches.math';

it('두 각의 합이 180°인 점에서 거리의 곱은 8이다', () => {
  for (let x = -4; x <= 0; x += 0.5) {
    const { angles: [a,b], gain } = probe(x);
    expect(Math.sign(a+b-180)).toBe(Math.sign(-2-x));
    expect(gain).toBeCloseTo(Math.hypot(x*x+4*x-4, 4*x+8));
  }
});
it('세 가지가 특성식을 만족하고 분기와 교차를 지난다', () => {
  for (let i=0; i<=500; i++) {
    const { gain, points } = sweep(i/500);
    for (const { re, im: y } of points) {
      const x = re+2;
      expect(x*(x*x-3*y*y-4)+gain).toBeCloseTo(0);
      expect(y*(3*x*x-y*y-4)).toBeCloseTo(0);
    }
  }
  expect(sweep(0).gain).toBeCloseTo(0);
  expect(sweep(0.3).gain).toBeCloseTo(3.0792);
  expect(sweep(0.8).gain).toBeCloseTo(48);
  expect(sweep(0.8).points[2].im).toBeCloseTo(Math.sqrt(8));
  for (const [,z] of rays) expect(Math.cos(3*Math.atan2(z.im,z.re+2))).toBeCloseTo(-1);
});

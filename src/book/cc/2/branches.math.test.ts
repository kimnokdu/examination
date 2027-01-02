import { expect, it } from 'vitest';
import { arriving, leaving, meet, probe, rays, sweep, zeroSweep } from './branches.math';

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
it('영점이 있는 계의 두 가지는 만났다가 다시 실수축으로 와서 하나만 영점에서 끝난다', () => {
  for (let i=0; i<=500; i++) {
    const { gain, points } = zeroSweep(i/500);
    for (const { re, im } of points) {
      // s²+(2+K)s+4K 의 실수부와 허수부
      expect(re*re-im*im+(2+gain)*re+4*gain).toBeCloseTo(0);
      expect(im*(2*re+2+gain)).toBeCloseTo(0);
    }
    if (i) expect(gain).toBeGreaterThan(zeroSweep((i-1)/500).gain);
  }
  for (const [i,q] of [0.25,0.65].entries()) {
    expect(zeroSweep(q).points[0].re).toBeCloseTo(meet[i]);
    expect(zeroSweep(q).points[1].re).toBeCloseTo(meet[i]);
  }
  expect(zeroSweep(0.25).gain).toBeCloseTo(0.343);
  expect(zeroSweep(0.65).gain).toBeCloseTo(11.657);
  const [near,far] = zeroSweep(1).points;
  expect(near.re).toBeCloseTo(-4.05);
  expect(far.re).toBeLessThan(-100);
});
it('켤레극점에서는 −45°로 떠나고 켤레영점에는 오른쪽에서 들어간다', () => {
  for (let u=0; u<=2.4; u+=0.1) {
    const { gain: k, real, re: x, im: y } = leaving(u);
    expect(real**3+2*real**2+2*real+k).toBeCloseTo(0);
    expect(x**3-3*x*y*y+2*(x*x-y*y)+2*x+k).toBeCloseTo(0);
    expect(y*(3*x*x-y*y+4*x+2)).toBeCloseTo(0);
  }
  const out = leaving(1e-5);
  expect(Math.atan2(out.im-1,out.re+1)*180/Math.PI).toBeCloseTo(-45,2);
  expect(leaving(2)).toMatchObject({ gain: 4, re: 0 });
  for (const k of [0.1,1,10,1e3]) {
    const { re: x, im: y } = arriving(k);
    expect((1+k)*(x*x-y*y)+2*k*x+2*k).toBeCloseTo(0);
    expect(2*y*((1+k)*x+k)).toBeCloseTo(0);
  }
  const near = arriving(1e6);
  expect(Math.atan2(near.im-1,near.re+1)*180/Math.PI).toBeCloseTo(0,2);
});
it('예제 4의 켤레극점에서는 45°로 떠난다', () => {
  // s(s²+4s+8)+K(s+2)=0 을 −2+j2 근처에서 뉴턴법으로 푼다
  const k = 1e-4;
  let [x,y] = [-2,2];
  for (let i=0;i<20;i++) {
    const [a,b] = [x*x-y*y, 2*x*y];
    const f = [x*a-y*b+4*a+(8+k)*x+2*k, x*b+y*a+4*b+(8+k)*y];
    const g = [3*a+8*x+8+k, 3*b+8*y];
    const m = g[0]**2+g[1]**2;
    x -= (f[0]*g[0]+f[1]*g[1])/m;
    y -= (f[1]*g[0]-f[0]*g[1])/m;
  }
  expect(Math.atan2(y-2,x+2)*180/Math.PI).toBeCloseTo(45,2);
});

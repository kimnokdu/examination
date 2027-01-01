import { expect, it } from 'vitest';
import { balance, LOADS, pack, range } from './measure.math';

it('끝 눈금에서 계기에는 60 mV, 1 mA가 걸린다', () => {
  for (let m=2; m<=7; m++) {
    const s = range(m);
    expect(s.mv-s.series).toBe(60);
    expect(m-60/s.shunt).toBeCloseTo(1);
  }
});
it('전지가 한 일은 안팎의 열로 남는다', () => {
  for (const n of [1,2,4]) for(const l of LOADS) {
    const s = pack(n,l,6);
    expect(s.heat+s.loss).toBeCloseTo(4*2*s.i/s.rows*6);
    expect(s.p).toBeLessThanOrEqual(4);
  }
});
it('작은 부하에는 병렬, 내부 저항과 비슷하면 직병렬, 큰 부하에는 직렬이 가장 많은 전류를 보낸다', () => {
  const amps = (l: number) => [4,2,1].map(n => pack(n,l,6).i);
  const [a,b,c] = [0.25,1,8].map(amps);
  expect(a[2]).toBeGreaterThan(a[1]); expect(a[1]).toBeGreaterThan(a[0]);
  expect(b[1]).toBeGreaterThan(b[0]); expect(b[0]).toBeCloseTo(b[2]);
  expect(c[0]).toBeGreaterThan(c[1]); expect(c[1]).toBeGreaterThan(c[2]);
});
it('대각선 곱이 같아지는 곳에서 극성이 바뀐다', () => {
  for(let x=4;x<=20;x++) expect(Math.sign(balance(x).delta)).toBe(Math.sign(6*8-4*x));
});

import { expect, it } from 'vitest';
import { angleDeg, magnitude } from '../../cc/1/complex.math';
import { depth, envelope, gamma, impedance, insideE, insideH, MEDIA, shares, snell, wall, waves, type Medium } from './wall.math';

const ALL = Object.keys(MEDIA) as Medium[];

it('좋은 도체에서는 α = β = 1/δ 이고 η = (1+j)/(σδ) 다', () => {
  const [f, s] = [1e6, 5.8e7];
  const d = depth(f, s);
  const g = gamma(f, s);
  expect(g.re * d).toBeCloseTo(1, 6);
  expect(g.im * d).toBeCloseTo(1, 6);
  const e = impedance(f, s);
  expect(e.re * s * d).toBeCloseTo(1, 6);
  expect(angleDeg(e)).toBeCloseTo(45, 6);
});
it('손실이 아주 작으면 α ≈ (σ/2)η 이고 손실이 없으면 α = 0 이다', () => {
  expect(gamma(1e9, 0, 4).re).toBeCloseTo(0, 9);
  expect(gamma(1e9, 1e-4, 4).re / ((1e-4 / 2) * (376.73 / 2))).toBeCloseTo(1, 3);
});
it('γ·η = jωμ', () => {
  const [g, e] = [gamma(1e8, 0.3, 5), impedance(1e8, 0.3, 5)];
  expect(g.re * e.re - g.im * e.im).toBeCloseTo(0, 6);
  expect(g.re * e.im + g.im * e.re).toBeCloseTo(2 * Math.PI * 1e8 * 4e-7 * Math.PI, 6);
});
it('도체 속의 E 는 H 보다 45° 앞서고 깊이 δ 에서 1/e 다', () => {
  expect(insideE(0, -Math.PI / 4)).toBeCloseTo(1, 9);
  expect(insideH(1, 1)).toBeCloseTo(Math.exp(-1), 9);
});
it('경계에서 E 와 H 의 접선 성분이 언제나 이어진다(완전 도체의 H 만 면전류만큼 뛴다)', () => {
  for (const m of ALL) for (const which of ['E', 'H'] as const) for (let q = 0; q < 1; q += 0.13) {
    const v = waves(wall(m), which, 0, q);
    if (m === 'pec' && which === 'H') expect(v.left).toBeCloseTo(2 * Math.cos(2 * Math.PI * q), 9);
    else expect(v.left).toBeCloseTo(v.t, 9);
  }
});
it('에너지: 1 − |Γ|² = |T|² Re(η1/η2)', () => {
  for (const m of ALL) {
    const w = wall(m);
    expect(shares(w).through).toBeCloseTo(magnitude(w.T) ** 2 * w.k.re, 9);
  }
  expect(shares(wall('glass')).back).toBeCloseTo(1 / 9, 9);
  expect(shares(wall('pec')).through).toBe(0);
});
it('완전 도체 앞의 정재파는 E 가 겉면과 반 파장마다 0, H 는 겉면에서 두 배다', () => {
  const w = wall('pec');
  for (const x of [0, -0.5, -1]) { expect(envelope(w, 'E', x)).toBeCloseTo(0, 9); expect(envelope(w, 'H', x)).toBeCloseTo(2, 9); }
  expect(envelope(w, 'E', -0.25)).toBeCloseTo(2, 9);
  expect(envelope(w, 'H', -0.25)).toBeCloseTo(0, 9);
});
it('정재파의 모양은 합친 파가 닿는 가장 큰 값이다', () => {
  for (const m of ALL) for (const which of ['E', 'H'] as const) for (const x of [-1.3, -0.6, -0.1]) {
    let top = 0;
    for (let i = 0; i < 2000; i++) top = Math.max(top, Math.abs(waves(wall(m), which, x, i / 2000).left));
    expect(top).toBeCloseTo(envelope(wall(m), which, x), 4);
  }
});
it('스넬의 법칙과 전반사', () => {
  expect(snell(1, 4, 60)).toBeCloseTo((Math.asin(Math.sqrt(3) / 4) * 180) / Math.PI, 9);
  expect(snell(4, 1, 30)).toBeCloseTo(90, 4);
  expect(snell(4, 1, 31)).toBeNull();
});

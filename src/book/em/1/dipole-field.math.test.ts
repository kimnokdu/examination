import { expect, it } from 'vitest';
import { ARROW_ONE, DOT, drawRadius, lineRadius, lineSpans, localArrows, polarPart, radial, skinRadius, strength, volt } from './dipole-field.math';

/** 두 점전하 ±1/δ (모멘트 1) 의 전위. 상수는 뺐다 */
function exact(r: number, th: number, d = 1e-3) {
  const [x, y] = [r * Math.sin(th), r * Math.cos(th)];
  return (1 / Math.hypot(x, y - d / 2) - 1 / Math.hypot(x, y + d / 2)) / d;
}

it('먼 곳의 식은 두 점전하의 전위와 맞고, 전계는 그 기울기다', () => {
  const h = 1e-5;
  for (const th of [0.2, 1.1, 2.4]) for (const r of [1, 2]) {
    expect(volt(r, th)).toBeCloseTo(exact(r, th), 5);
    expect(-(volt(r + h, th) - volt(r - h, th)) / (2 * h)).toBeCloseTo(radial(r, th), 6);
    expect(-(volt(r, th + h) - volt(r, th - h)) / (2 * h) / r).toBeCloseTo(polarPart(r, th), 6);
    expect(strength(r, th)).toBeCloseTo(Math.sqrt(1 + 3 * Math.cos(th) ** 2) / r ** 3, 12);
  }
});
it('끝값과 거리의 비', () => {
  expect(strength(1, 0)).toBeCloseTo(2);
  expect(strength(1, Math.PI / 2)).toBeCloseTo(1);
  expect(strength(1, Math.PI)).toBeCloseTo(2);
  expect(volt(1, Math.PI / 2)).toBeCloseTo(0);
  expect(strength(2, 1) / strength(1, 1)).toBeCloseTo(1 / 8);
  expect(volt(2, 1) / volt(1, 1)).toBeCloseTo(1 / 4);
});
it('각도 그림의 화살표는 거리의 몫을 뺀 길이이고, E 는 언제나 P 점보다 길며 전하를 뚫지 않는다', () => {
  for (let deg = 0; deg <= 180; deg += 5) {
    const th = (deg * Math.PI) / 180;
    const [er, et] = localArrows(th, ARROW_ONE);
    expect(er / ARROW_ONE).toBeCloseTo(radial(1.7, th) * 1.7 ** 3, 12);
    expect(et / ARROW_ONE).toBeCloseTo(polarPart(1.7, th) * 1.7 ** 3, 12);
    const len = Math.hypot(er, et);
    expect(len).toBeGreaterThan(2 * DOT);
    // 전하는 가운데에서 11 안에 있다. P 에서 가장 안쪽으로 오는 것은 θ = 180° 의 화살표다
    for (const r of [1, 2]) {
      const R = drawRadius(r);
      const tip = Math.hypot(R * Math.sin(th) + er * Math.sin(th) + et * Math.cos(th), R * Math.cos(th) + er * Math.cos(th) - et * Math.sin(th));
      expect(tip).toBeGreaterThan(11);
    }
  }
});
it('전기력선은 전계를 따라가고, 등전위면의 전위는 고르다', () => {
  for (const th of [0.5, 1.2, 2.2]) {
    const c = 2.5;
    const slope = (lineRadius(c, th + 1e-6) - lineRadius(c, th - 1e-6)) / 2e-6 / lineRadius(c, th);
    expect(slope).toBeCloseTo(radial(1, th) / polarPart(1, th), 4);
  }
  for (const th of [0, 0.7, 1.4]) expect(volt(skinRadius(0.25, th), th)).toBeCloseTo(0.25, 9);
  for (const [a, b] of lineSpans(4.6, 0.2, 2.8)) for (const th of [a, b]) expect(lineRadius(4.6, th)).toBeLessThanOrEqual(2.8 + 1e-9);
});

import { describe, expect, it } from 'vitest';
import { dielectricImages, lineHeight, planeSigma, potential, radialField, SEEDS, sphereForce, sphereImages, sphereInField, stream } from './images.math';

/** 0 에서 b 까지의 적분(가운데 점) */
const integral = (f: (x: number) => number, b: number, n = 200000) => Array.from({ length: n }, (_, i) => f(((i + 0.5) * b) / n)).reduce((s, v) => s + v, 0) * (b / n);

describe('평면', () => {
  it('반지름 R 안의 유도전하는 −(1 − d/√(R²+d²)) 다', () => {
    const [d, R] = [0.7, 5];
    expect(integral((x) => planeSigma(x, d) * 2 * Math.PI * x, R)).toBeCloseTo(-(1 - d / Math.hypot(R, d)), 6);
  });
});

describe('구', () => {
  it('접지한 구의 겉면은 어디서나 0 V 다', () => {
    const all = [{ q: 1, x: 2.3 }, ...sphereImages(1, 2.3, true)];
    for (let t = 0; t <= Math.PI; t += 0.3) expect(potential(all, Math.cos(t), Math.sin(t))).toBeCloseTo(0, 12);
  });
  it('접지하지 않은 구는 겉면이 같은 전위이고 전체 전하가 0 이다', () => {
    const all = [{ q: 1, x: 2 }, ...sphereImages(1, 2, false)];
    for (let t = 0; t <= Math.PI; t += 0.3) expect(potential(all, Math.cos(t), Math.sin(t))).toBeCloseTo(0.5, 12);
    expect(integral((t) => radialField(1, 2, false, t) * Math.sin(t), Math.PI) / 2).toBeCloseTo(0, 6);
    expect(integral((t) => radialField(1, 2, true, t) * Math.sin(t), Math.PI) / 2).toBeCloseTo(-0.5, 6);
  });
  it('힘은 영상전하와의 쿨롱 힘을 더한 것과 같고 늘 끌어당긴다', () => {
    for (const grounded of [true, false]) for (const d of [1.1, 2, 5]) {
      const f = sphereImages(1, d, grounded).reduce((s, q) => s - q.q / (d - q.x) ** 2, 0);
      expect(sphereForce(1, d, grounded)).toBeCloseTo(f, 10);
      expect(f).toBeGreaterThan(0);
    }
  });
});

describe('유전체 평면', () => {
  it('경계에서 전위와 D 의 수직 성분이 이어진다', () => {
    for (const k of [0.2, 1, 3, 10]) {
      const { q1, q2 } = dielectricImages(k);
      expect((1 + q1) / 1).toBeCloseTo(q2 / k, 12); // 전위: q/ε
      expect(1 - q1).toBeCloseTo(q2, 12); // D 의 수직 성분
    }
    expect(dielectricImages(1e9).q1).toBeCloseTo(-1, 6);
  });
});

describe('평등 전계 속의 구', () => {
  it('출발하는 선의 간격은 가운데까지 모두 같고 위아래가 대칭이다', () => {
    SEEDS.slice(1).forEach((h, i) => expect(h - SEEDS[i]).toBeCloseTo(0.3, 12));
    SEEDS.forEach((h, i) => expect(h).toBeCloseTo(-SEEDS[SEEDS.length - 1 - i], 12));
  });
  it('겉면에서 전속선이 이어지고 멀리서는 평행하다', () => {
    for (const k of [0.25, 4, Infinity]) {
      const t = 0.8;
      expect(stream(k, 1.000001 * Math.cos(t), 1.000001 * Math.sin(t))).toBeCloseTo(sphereInField(k).d * Math.sin(t) ** 2, 4);
      expect(lineHeight(k, 0.9, 40)).toBeCloseTo(0.9, 4);
    }
  });
  it('안쪽 E 는 3ε₁/(2ε₁+ε₂) 배다', () => {
    expect(sphereInField(4).e).toBeCloseTo(0.5, 12);
    expect(sphereInField(1)).toEqual({ kappa: 0, e: 1, d: 1 });
    expect(sphereInField(1e9).d).toBeCloseTo(sphereInField(Infinity).d, 6);
  });
});

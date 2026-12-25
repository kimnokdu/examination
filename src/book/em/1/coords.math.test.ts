import { describe, expect, it } from 'vitest';
import { frame, fromCyl, fromSph, toAll, type System } from './coords.math';
import { cross, dot } from './vec-product.math';

describe('좌표계', () => {
  it('본문의 예: (1, √3, 2√3)', () => {
    const a = toAll([1, Math.sqrt(3), 2 * Math.sqrt(3)]);
    expect([a.r, a.phi, a.R, a.theta].map((v) => Math.round(v! * 1000) / 1000)).toEqual([2, 60, 4, 30]);
  });
  it('갔다가 돌아오면 같다', () => {
    const p = fromSph(2.4, 50, 200);
    const a = toAll(p);
    expect(a.R).toBeCloseTo(2.4);
    expect(a.theta).toBeCloseTo(50);
    expect(a.phi).toBeCloseTo(200);
    fromCyl(a.r, a.phi!, a.z).forEach((v, i) => expect(v).toBeCloseTo(p[i]));
  });
  it('z 축에서는 φ 를 정할 수 없다', () => expect(toAll([0, 0, 1.4]).phi).toBeNull());
  it('세 단위벡터는 서로 직각이고 오른손 순서다', () => {
    for (const s of ['rect', 'cyl', 'sph'] as System[]) {
      const [u, v, w] = frame(s, fromSph(2, 40, 110));
      expect(dot(u, v)).toBeCloseTo(0);
      expect(dot(v, w)).toBeCloseTo(0);
      cross(u, v).forEach((x, i) => expect(x).toBeCloseTo(w[i]));
    }
  });
});

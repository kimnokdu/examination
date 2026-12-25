/** 직각, 원통, 구 좌표를 서로 바꾼다. 각은 도. z 축에서는 φ 를, 원점에서는 θ 도 정할 수 없다(null) */
import type { Vec } from './vec-product.math';

export type System = 'rect' | 'cyl' | 'sph';
const D = Math.PI / 180;
const clean = (v: number) => (Math.abs(v) < 1e-9 ? 0 : v);
export const fromCyl = (r: number, phi: number, z: number): Vec => [clean(r * Math.cos(phi * D)), clean(r * Math.sin(phi * D)), z];
export const fromSph = (R: number, theta: number, phi: number): Vec => fromCyl(clean(R * Math.sin(theta * D)), phi, clean(R * Math.cos(theta * D)));
export function toAll([x, y, z]: Vec) {
  const r = Math.hypot(x, y);
  const R = Math.hypot(r, z);
  return {
    x, y, z, r, R,
    phi: r < 1e-9 ? null : (Math.atan2(y, x) / D + 360) % 360,
    theta: R < 1e-9 ? null : Math.atan2(r, z) / D,
  };
}

/** 좌표계마다의 세 단위벡터. z 축 위에서는 φ 를 0 으로 본다 */
export function frame(system: System, p: Vec): Vec[] {
  if (system === 'rect') return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const all = toAll(p);
  const [c, s] = [Math.cos((all.phi ?? 0) * D), Math.sin((all.phi ?? 0) * D)];
  const around: Vec = [-s, c, 0];
  if (system === 'cyl') return [[c, s, 0], around, [0, 0, 1]];
  const [ct, st] = [Math.cos((all.theta ?? 0) * D), Math.sin((all.theta ?? 0) * D)];
  return [[st * c, st * s, ct], [ct * c, ct * s, -st], around];
}

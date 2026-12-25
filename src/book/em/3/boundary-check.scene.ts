import { THREE, V } from '../../../stage/kit';
import { box, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { across, components } from './boundary.math';

export type Show = 'field' | 'loop' | 'tangent' | 'box' | 'normal';
export interface BoundaryParams { show: Show }

/** 그림의 입사각과 두 쪽의 유전율 */
export const [T1, EPS1, EPS2] = [35, 1, 3];
const { theta2, e, d } = across(T1, EPS1, EPS2);
const RAD = Math.PI / 180;
/** 1쪽의 E 와 D 를 나타내는 길이 */
const [E1, D1] = [1.8, 1.4];
/** 장면 2에서 고리와 겹치지 않게 비켜 그리는 두 전계를 줄이는 배수. 둘의 길이 비가 그대로라야 한다 */
const AWAY = 0.8;
/** 통과 고리의 화살표를 경계에서 띄우는 높이 */
const [LIFT_T, LIFT_N] = [0.3, 0.1];
const dir = (deg: number) => V(Math.sin(deg * RAD), -Math.cos(deg * RAD), 0);

/** 두 유전체의 경계면. 가로지르는 가는 고리와 납작한 통으로 무엇이 이어지는지 따진다 */
const boundaryCheck: SceneFactory<BoundaryParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  root.add(box(5.2, 1.7, 2.6, mat(P.accent, { opacity: 0.13, rough: 0.9 }), [0, -0.87, 0], 0));
  const face = veil(kit, new THREE.PlaneGeometry(5.2, 2.6).rotateX(-Math.PI / 2), P.muted, 0.22);
  root.add(face);

  const group = (...names: Show[]) => {
    const g = new THREE.Group();
    g.userData.on = names;
    root.add(g);
    return g;
  };
  const add = (g: THREE.Group, color: string, from: THREE.Vector3, to: THREE.Vector3, r = 0.045) => {
    const v = to.clone().sub(from);
    const a = kit.arrow(color, r, r * 4);
    a.set3(from, v, v.length());
    g.add(a);
  };
  const o = V(0, 0, 0);
  const e1 = dir(T1).multiplyScalar(E1);
  const e2 = dir(theta2).multiplyScalar(E1 * e);
  const d1 = dir(T1).multiplyScalar(D1);
  const d2 = dir(theta2).multiplyScalar(D1 * d);

  // 처음: 두 전계와 법선
  const whole = group('field');
  add(whole, P.text, e1.clone().negate(), o);
  add(whole, P.text, o, e2);
  const dash = mat(P.muted, { rough: 0.8 });
  for (let y = -1.5; y < 1.55; y += 0.24) whole.add(kit.tube([V(0, y, 0), V(0, y + 0.06, 0), V(0, y + 0.13, 0)], 0.014, dash, false, 2));

  // 고리: 경계를 가로지르는 가는 네모 길
  const wire = mat(P.force, { rough: 0.5, glow: 0.2 });
  const loop = (g: THREE.Group, h: number) => {
    const [w, y] = [1.2, h / 2];
    const corners = [V(-w, y, 0), V(w, y, 0), V(w, -y, 0), V(-w, -y, 0)];
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 4];
      g.add(kit.tube([a, a.clone().lerp(b, 0.5), b], 0.022, wire, false, 4));
    });
    add(g, P.force, V(-0.3, y, 0), V(0.4, y, 0), 0.05);
    add(g, P.force, V(0.3, -y, 0), V(-0.4, -y, 0), 0.05);
  };
  const tall = group('loop');
  loop(tall, 1.3);
  add(tall, P.text, V(0, 0.9, 0).addScaledVector(e1, -AWAY * 0.75), V(0, 0.9, 0).addScaledVector(e1, AWAY * 0.25));
  add(tall, P.text, V(0, -0.8, 0).addScaledVector(e2, -AWAY * 0.34), V(0, -0.8, 0).addScaledVector(e2, AWAY * 0.66));

  // 납작해진 고리와 접선 성분. 위아래의 화살표 길이가 같다
  const flat = group('tangent');
  loop(flat, 0.16);
  add(flat, P.text, e1.clone().negate(), o);
  add(flat, P.text, o, e2);
  const parts = components(T1, E1, D1);
  for (const [from, to] of parts.tangent(LIFT_T)) add(flat, P.accent, V(...from), V(...to));

  // 통: 경계를 사이에 둔 납작한 원통
  const drum = (g: THREE.Group, h: number) => {
    g.add(veil(kit, new THREE.CylinderGeometry(0.85, 0.85, h, 40), P.force, 0.2));
    for (const y of [h / 2, -h / 2]) {
      const rim = Array.from({ length: 33 }, (_, i) => V(0.85 * Math.cos((i / 16) * Math.PI), y, 0.85 * Math.sin((i / 16) * Math.PI)));
      g.add(kit.tube(rim, 0.018, wire, false, 64));
    }
  };
  const can = group('box');
  drum(can, 0.5);
  add(can, P.accent, d1.clone().negate(), o);
  add(can, P.accent, o, d2);
  // 윗면과 아랫면을 지나는 법선 성분. 길이가 같다
  const thin = group('normal');
  drum(thin, 0.18);
  const [upper, lower] = parts.normal(LIFT_N);
  for (const [from, to] of [upper, lower]) add(thin, P.accent, V(...from), V(...to));

  const at = (v: THREE.Vector3): [number, number, number] => [v.x, v.y, v.z];
  const only = (...names: Show[]) => (p: BoundaryParams) => names.includes(p.show);
  return {
    view: { az: 16, el: 14, dist: 11 },
    object: root,
    labels: [
      { text: '1쪽: ε₁', at: [2.1, 1.25, 0], facing: [0, 0, 1] },
      { text: '2쪽: ε₂ = 3ε₁', at: [-1.7, -0.9, 1.3], facing: [0, 0, 1] },
      { text: 'E₁', at: at(e1.clone().negate()), off: [-18, 0], show: only('field', 'tangent') },
      { text: 'E₂', at: at(e2), off: [18, 6], show: only('field', 'tangent') },
      { text: 'E₁', at: at(V(0, 0.9, 0).addScaledVector(e1, -AWAY * 0.75)), off: [-18, 0], show: only('loop') },
      { text: 'E₂', at: at(V(0, -0.8, 0).addScaledVector(e2, AWAY * 0.66)), off: [18, 6], show: only('loop') },
      { text: '법선', at: [0, 1.6, 0], show: only('field') },
      { text: '고리', at: [-1.2, 0.65, 0], off: [-22, -6], show: only('loop'), color: '--force' },
      { text: 'E₁ sin θ₁', at: [-e1.x / 2, LIFT_T, 0], off: [-10, -18], show: only('tangent'), color: '--accent' },
      { text: 'E₂ sin θ₂', at: [e2.x / 2, -LIFT_T, 0], off: [12, 20], show: only('tangent'), color: '--accent' },
      { text: 'D₁', at: at(d1.clone().negate()), off: [-18, 0], show: only('box'), color: '--accent' },
      { text: 'D₂', at: at(d2), off: [18, 6], show: only('box'), color: '--accent' },
      { text: 'D₁ cos θ₁', at: upper[0], off: [-48, 0], show: only('normal'), color: '--accent' },
      { text: 'D₂ cos θ₂', at: lower[1], off: [-48, 4], show: only('normal'), color: '--accent' },
    ],
    update(_, p) {
      for (const g of root.children) if (g.userData.on) g.visible = (g.userData.on as Show[]).includes(p.show);
    },
  };
};
export default boundaryCheck;

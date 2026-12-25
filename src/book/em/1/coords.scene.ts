import { THREE, V, type Kit } from '../../../stage/kit';
import { veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { frame, toAll, type System } from './coords.math';
import type { Vec } from './vec-product.math';

export interface CoordParams { system: System; at: Vec }
/** 수학의 (x, y, z) 를 화면에서 z 가 위가 되게 */
const put = ([x, y, z]: Vec) => V(y, z, x);
const D = Math.PI / 180;

export default function coords(k: Kit): Scene3D<CoordParams> {
  const { P } = k;
  const root = new THREE.Group();
  const axis = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec[];
  for (const a of axis) root.add(k.arrow(P.muted, 0.018, 0.18).set3([0, 0, 0], put(a), 2.9));
  const step = [0, 1, 2].map(() => k.arrow(P.text, 0.028, 0.001));
  const unit = [P.accent, P.b, P.c].map((c) => k.arrow(c, 0.035, 0.18));
  const point = k.mesh(new THREE.SphereGeometry(0.09, 20, 14), k.mat(P.north));
  const arcs = [0, 1].map(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 8, 6), k.mat(P.force), 24);
    m.frustumCulled = false;
    return m;
  });
  const cylinder = veil(k, new THREE.CylinderGeometry(1, 1, 1, 48, 1, true), P.accent, 0.12);
  const ball = veil(k, new THREE.SphereGeometry(1, 40, 24), P.accent, 0.1);
  const floor = veil(k, new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), P.accent, 0.16);
  const tags = Array.from({ length: 5 }, () => new THREE.Object3D());
  root.add(...step, ...unit, point, ...arcs, cylinder, ball, floor, ...tags);

  const m4 = new THREE.Matrix4();
  const arc = (m: THREE.InstancedMesh, at: (u: number) => Vec) => {
    for (let i = 0; i < m.count; i++) m.setMatrixAt(i, m4.makeTranslation(put(at(i / (m.count - 1)))));
    m.instanceMatrix.needsUpdate = true;
  };
  const line = (i: number, from: Vec, to: Vec) => {
    const [a, b] = [put(from), put(to)];
    const d = b.clone().sub(a);
    step[i].set3(a, d.lengthSq() > 1e-8 ? d : V(0, 1, 0), d.length());
  };
  const NAMES: Record<System, string[]> = { rect: ['x 쪽', 'y 쪽', 'z 쪽'], cyl: ['r 쪽', 'φ 쪽', 'z 쪽'], sph: ['R 쪽', 'θ 쪽', 'φ 쪽'] };

  return {
    view: { az: 38, el: 20, dist: 14.8, target: [0, 0.15, 0] },
    object: root,
    labels: [
      { text: 'x', at: [0, 0, 3.15] },
      { text: 'y', at: [3.15, 0, 0] },
      { text: 'z', at: [0, 3.15, 0] },
      { text: 'P', at: point, color: '--pole-n', off: [-14, -10] },
      ...[0, 1, 2].map((i) => ({ text: (_: number, p: CoordParams) => NAMES[p.system][i], at: tags[i], color: ['--accent', '--ph-b', '--ph-c'][i] })),
    ],
    update(_, p) {
      const a = toAll(p.at);
      const P3 = put(p.at);
      point.position.copy(P3);
      const phi = a.phi ?? 0;
      const around = (r: number, u: number, z = 0): Vec => [r * Math.cos(u * phi * D), r * Math.sin(u * phi * D), z];
      const foot: Vec = [a.x, a.y, 0];
      cylinder.visible = p.system === 'cyl';
      ball.visible = p.system === 'sph';
      floor.visible = p.system === 'rect' && Math.abs(a.x * a.y) > 1e-6;
      arcs[0].visible = p.system !== 'rect' && a.r > 0.01;
      arcs[1].visible = p.system === 'sph';
      if (p.system === 'rect') {
        line(0, [0, 0, 0], [a.x, 0, 0]);
        line(1, [a.x, 0, 0], foot);
        line(2, foot, p.at);
        floor.scale.set(Math.abs(a.y) || 0.001, 1, Math.abs(a.x) || 0.001);
        floor.position.set(a.y / 2, 0, a.x / 2);
      } else if (p.system === 'cyl') {
        line(0, [0, 0, 0], foot);
        line(1, foot, p.at);
        step[2].visible = false;
        arc(arcs[0], (u) => around(Math.min(a.r, 0.7), u));
        cylinder.scale.set(a.r, 2.6, a.r);
        cylinder.position.set(0, 1.3, 0);
      } else {
        line(0, [0, 0, 0], p.at);
        line(1, [0, 0, 0], foot);
        line(2, foot, p.at);
        arc(arcs[0], (u) => around(Math.min(a.r, 0.7), u));
        const t = (a.theta ?? 0) * D;
        arc(arcs[1], (u) => [0.95 * Math.sin(u * t) * Math.cos(phi * D), 0.95 * Math.sin(u * t) * Math.sin(phi * D), 0.95 * Math.cos(u * t)]);
        ball.scale.setScalar(a.R);
      }
      // 단위벡터는 길이가 모두 같다(방향만)
      frame(p.system, p.at).forEach((u, i) => {
        unit[i].set3(P3, put(u), 0.75);
        // 앞을 보는 화살표는 화면에서 짧아 보여 이름표를 더 멀리 둔다
        tags[i].position.copy(P3).addScaledVector(put(u), (i === 0 && p.system === 'rect') || (i < 2 && p.system === 'cyl') ? 1.5 : 1.05);
      });
    },
  };
}

import { THREE, V } from '../../../stage/kit';
import { dim, ring } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { pairForce } from './force.math';

/** d 는 간격 [m], 전류는 둘 다 100 A. same 은 같은 방향 */
export interface ParallelParams { same: boolean; d: number }
/** 0.1 m 를 1 로 그린다 */
export const SCALE = 10;
export const FORCE = 42; // N/m 를 길이로
export const FIELD = 4200; // Wb/m² 를 길이로

const parallel: SceneFactory<ParallelParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const wires = [0, 1].map(() => { const m = kit.mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.6, 24), copper); root.add(m); return m; });
  const flows = [0, 1].map(() => { const a = kit.arrow(P.accent, 0.045, 0.24); root.add(a); return a; });
  // 힘은 도선마다 두 자리에 그린다. 마주 보는 화살표가 겹치지 않게 높이를 달리한다
  const pushes = [[-0.75, 0.75], [-0.4, 1.1]].map((ys) => ys.map((y) => { const a = kit.arrow(P.force, 0.05, 0.22); root.add(a); return { a, y }; }));
  const track = ring(1, mat(P.b, { rough: 0.5, glow: 0.2 }), 0.014);
  const field = kit.arrow(P.b, 0.05, 0.24);
  const gap = dim(kit, V(-0.5, 0, 0), V(0.5, 0, 0), P.text);
  const [tag1, tag2, tagB, tagF] = [0, 1, 2, 3].map(() => new THREE.Object3D());
  root.add(track, field, gap, tag1, tag2, tagB, tagF);
  return {
    view: { az: 26, el: 26, dist: 10.6 },
    object: root,
    labels: [
      { text: '왼쪽 전류', at: tag1, color: '--flow', off: [-34, -6] },
      { text: '오른쪽 전류', at: tag2, color: '--flow', off: [40, -6] },
      { text: '자계 B', at: tagB, color: '--ph-b', off: [38, -2] },
      { text: '힘 F', at: tagF, color: '--force', off: [32, 24] },
    ],
    update(_, p) {
      const x = (p.d * SCALE) / 2;
      const f = pairForce(100, p.same ? 100 : -100, p.d);
      wires[0].position.x = -x;
      wires[1].position.x = x;
      const way = p.same ? 1 : -1;
      flows[0].set3([-x - 0.16, 1.05, 0], [0, 1, 0], 0.75);
      flows[1].set3([x + 0.16, way > 0 ? 1.05 : 1.8, 0], [0, way, 0], 0.75);
      tag1.position.set(-x - 0.16, 1.5, 0);
      tag2.position.set(x + 0.16, 1.5, 0);
      [f.onLeft, f.onRight].forEach((v, i) => pushes[i].forEach(({ a, y }) => a.set3([i ? x : -x, y, 0], [v[0], 0, 0], FORCE * Math.abs(v[0]))));
      track.position.x = -x;
      track.scale.set(2 * x, 1, 2 * x);
      field.set3([x, 0, 0], V(...f.B), FIELD * Math.hypot(...f.B));
      tagB.position.set(x, 0, 0).addScaledVector(V(...f.B).normalize(), FIELD * Math.hypot(...f.B));
      (gap.children as ReturnType<typeof kit.arrow>[]).forEach((a, i) => a.set3([0, -1.5, 0], [i ? 1 : -1, 0, 0], x - 0.07));
      tagF.position.set(x, -0.4, 0);
    },
  };
};
export default parallel;

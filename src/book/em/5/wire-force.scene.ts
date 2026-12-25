import { THREE, V } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { wireForce, wireWay } from './force.math';

export interface WireForceParams { theta: number; side: 1 | -1 }
/** 도선의 절반 길이, 자극 면의 자리, 힘이 가장 클 때의 화살표 */
export const HALF = 1.35;
export const FACE = 1.6;
export const LONG = 1.45;

const wireScene: SceneFactory<WireForceParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  root.add(box(0.8, 1.5, 2.1, mat(P.north, { rough: 0.4, opacity: 0.55 }), [-FACE - 0.4, 0, 0]), box(0.8, 1.5, 2.1, mat(P.south, { rough: 0.4, opacity: 0.55 }), [FACE + 0.4, 0, 0]));
  for (const y of [-0.5, 0.5]) for (const z of [-0.75, 0.75]) root.add(kit.arrow(P.b, 0.024, 0.16).set3([-FACE + 0.05, y, z], [1, 0, 0], 2 * FACE - 0.1));
  const wire = kit.mesh(new THREE.CylinderGeometry(0.075, 0.075, 2 * HALF, 24), mat(P.copper, { metal: 0.7, rough: 0.35 }));
  const flow = kit.arrow(P.accent, 0.05, 0.26);
  const push = kit.arrow(P.force, 0.065, 0.3);
  const [tagI, tagF] = [new THREE.Object3D(), new THREE.Object3D()];
  root.add(wire, flow, push, tagI, tagF);
  return {
    view: { az: 28, el: 22, dist: 10.6 },
    object: root,
    labels: [
      { text: 'N', at: [-FACE - 0.4, 0.95, 0], color: '--pole-n' },
      { text: 'S', at: [FACE + 0.4, 0.95, 0], color: '--pole-s' },
      { text: '자계 B (검지)', at: [-1, -0.5, 0.75], color: '--ph-b', off: [0, 22] },
      { text: '전류 I (중지)', at: tagI, color: '--flow', off: [0, 18], show: (p) => p.side > 0 },
      { text: '전류 I (중지)', at: tagI, color: '--flow', off: [46, -14], show: (p) => p.side < 0 },
      { text: '힘 F (엄지)', at: tagF, color: '--force', off: [52, 0], show: (p) => Math.sin((p.theta * Math.PI) / 180) > 0.1 },
    ],
    update(_, p) {
      const d = V(...wireWay(p.theta, p.side));
      wire.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      // 전류 화살표는 도선 바로 위에 나란히 띄운다
      flow.set3(d.clone().multiplyScalar(0.35).add(V(0, 0.15, 0)), d, 0.95);
      tagI.position.copy(d.clone().multiplyScalar(HALF));
      const f = V(...wireForce(p.theta, p.side)).multiplyScalar(LONG);
      const len = f.length();
      push.set3([0, 0, 0], len > 1e-9 ? f : V(0, 1, 0), len);
      push.visible = len > 0.02;
      tagF.position.copy(f).multiplyScalar(0.85);
    },
  };
};
export default wireScene;

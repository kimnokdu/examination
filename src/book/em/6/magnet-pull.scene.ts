import { THREE, V } from '../../../stage/kit';
import { box, heads } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { coilPath } from './coil.math';
import { arrowLength, drawnGap, pull } from './magnet.math';

export interface MagnetPullParams { I: number; g: number }

/** 철심 두께, 다리의 가운데 x, 계철의 가운데 y, 자극면의 y */
const T = 0.5;
const LEG = 0.95;
const TOP = 1.05;
const FACE = -0.05;

const magnetPull: SceneFactory<MagnetPullParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const iron = mat(P.steel, { opacity: 0.3, metal: 0.4, rough: 0.5 });
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const line = mat(P.b, { glow: 0.45, rough: 0.5 });
  const flow = mat(P.accent, { glow: 0.35, rough: 0.4 });

  root.add(box(2 * LEG + T, T, T, iron, [0, TOP, 0]));
  for (const s of [-1, 1]) root.add(box(T, TOP - FACE - T / 2, T, iron, [s * LEG, (TOP - T / 2 + FACE) / 2, 0]));
  const armature = box(2 * LEG + T, T, T, iron);
  root.add(armature);

  // 계철에 감은 코일. 자속은 계철에서 +x 쪽이다
  const path = coilPath({ axis: 'x', sense: 1, center: [0, TOP, 0], len: 1.05, r: 0.43, turns: 7 }).map((p) => V(...p));
  root.add(kit.tube(path, 0.035, copper, false, path.length));
  // 앞쪽(z+)을 지나는 자리의 전류 화살촉
  for (const turn of [1, 3, 5]) {
    const i = turn * 32 + 8;
    const tangent = path[i + 1].clone().sub(path[i - 1]).normalize();
    const at = path[i].clone().add(V(0, 0, 0.03));
    root.add(heads([at.clone().addScaledVector(tangent, -0.15), at.clone().addScaledVector(tangent, 0.15)], flow, [0.5], 0.22));
  }

  // 자속의 길: 계철(+x), 오른쪽 다리(아래), 철편(−x), 왼쪽 다리(위)
  const loops = new THREE.Group();
  root.add(loops);
  const parts = [-0.13, 0.13].map((z) => {
    const g = new THREE.Group();
    const top = kit.tube([V(-LEG, TOP, z), V(LEG, TOP, z)], 0.02, line, false, 2);
    const right = kit.tube([V(LEG, TOP, z), V(LEG, FACE, z)], 0.02, line, false, 2);
    const left = kit.tube([V(-LEG, FACE, z), V(-LEG, TOP, z)], 0.02, line, false, 2);
    g.add(top, right, left,
      heads([V(-0.2, TOP, z), V(0.2, TOP, z)], line, [0.5], 0.24),
      heads([V(LEG, 0.65, z), V(LEG, 0.25, z)], line, [0.5], 0.24),
      heads([V(-LEG, 0.25, z), V(-LEG, 0.65, z)], line, [0.5], 0.24));
    loops.add(g);
    // 공극을 건너는 토막과 철편 속
    const gapR = kit.tube([V(0, 0, 0), V(0, -1, 0)], 0.02, line, false, 2);
    const gapL = gapR.clone();
    gapR.position.set(LEG, FACE, z);
    gapL.position.set(-LEG, FACE, z);
    const bottom = kit.tube([V(LEG, 0, z), V(-LEG, 0, z)], 0.02, line, false, 2);
    const downR = kit.tube([V(0, 0, 0), V(0, -1, 0)], 0.02, line, false, 2);
    const downL = downR.clone();
    const head = heads([V(0.2, 0, z), V(-0.2, 0, z)], line, [0.5], 0.24);
    g.add(gapR, gapL, bottom, downR, downL, head);
    return { z, gapR, gapL, bottom, downR, downL, head };
  });

  const force = kit.arrow(P.force, 0.06, 0.24);
  const [tagF, tagN, tagS, tagG] = Array.from({ length: 4 }, () => new THREE.Object3D());
  // 가장 왼쪽 화살촉(첫 번째 감은 자리)
  const tagI: [number, number, number] = [path[40].x, path[40].y, path[40].z];
  root.add(force, tagF, tagN, tagS, tagG);

  return {
    view: { az: 22, el: 12, dist: 7.8, target: [0, 0.25, 0] },
    object: root,
    labels: [
      { text: 'N', at: tagN, color: '--pole-n', off: [22, 0], facing: [0.3, 0, 1] },
      { text: 'S', at: tagS, color: '--pole-s', off: [-22, 0], facing: [-0.3, 0, 1] },
      { text: '공극', at: tagG, off: [40, 4], facing: [0.3, 0, 1] },
      { text: '전류 I', at: tagI, color: '--flow', off: [-34, 0], facing: [0, 0, 1] },
      { text: '힘 F', at: tagF, color: '--force', off: [26, 0] },
      { text: '자속', at: [0, TOP + 0.5, 0], color: '--ph-b' },
    ],
    update(_t, p) {
      const g = drawnGap(p.g);
      const armY = FACE - g - T / 2;
      armature.position.y = armY;
      for (const s of parts) {
        s.gapR.scale.y = s.gapL.scale.y = g;
        s.downR.position.set(LEG, FACE - g, s.z);
        s.downL.position.set(-LEG, FACE - g, s.z);
        s.downR.scale.y = s.downL.scale.y = T / 2;
        s.bottom.position.y = armY;
        s.head.position.y = armY;
      }
      const len = arrowLength(pull(p.I, p.g));
      // 철편 앞에서 위로. 길이는 힘에 비례한다
      force.set3([0, armY, T / 2 + 0.25], [0, 1, 0], len);
      tagF.position.set(0, armY + len, T / 2 + 0.25);
      tagN.position.set(LEG, FACE + 0.12, T / 2);
      tagS.position.set(-LEG, FACE + 0.12, T / 2);
      tagG.position.set(LEG, FACE - g / 2, T / 2);
    },
  };
};
export default magnetPull;

import { THREE, V } from '../../../stage/kit';
import { box, heads } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { CORE, drawnGap, fluxLoop, leakPath, type P2 } from './circuit.math';
import { coilPath } from './coil.math';

export interface GapCoreParams {
  lg: number;
  show: 'mmf' | 'flux' | 'fringe' | 'leak';
}

const OFFSETS = [-0.16, 0, 0.16];

const gapCore: SceneFactory<GapCoreParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const { x, y, t } = CORE;
  const iron = mat(P.steel, { opacity: 0.3, metal: 0.4, rough: 0.5 });
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const line = mat(P.b, { glow: 0.45, rough: 0.5 });
  const flow = mat(P.accent, { glow: 0.35, rough: 0.4 });

  // 왼쪽 다리, 위와 아래 계철, 공극으로 갈라진 오른쪽 다리
  const half = y + t / 2;
  root.add(box(t, 2 * y - t, t, iron, [-x, 0, 0]));
  for (const s of [-1, 1]) root.add(box(2 * x + t, t, t, iron, [0, s * y, 0]));
  const upper = box(t, 1, t, iron);
  const lower = box(t, 1, t, iron);
  root.add(upper, lower);

  const path = coilPath({ axis: 'y', sense: 1, center: [-x, 0, 0], len: 1.2, r: 0.46, turns: 8 }).map((p) => V(...p));
  root.add(kit.tube(path, 0.035, copper, false, path.length));
  // 앞쪽(z+)을 지나는 자리의 전류 화살촉
  for (const turn of [1, 3, 5, 7]) {
    // sense +1, 축 y 에서 z = r cos a 라 a = 0 (turn 바퀴째)이 맨 앞이다
    const i = turn * 32;
    const tangent = path[i + 1].clone().sub(path[i - 1]).normalize();
    const at = path[i].clone().add(V(0, 0, 0.03));
    root.add(heads([at.clone().addScaledVector(tangent, -0.15), at.clone().addScaledVector(tangent, 0.15)], flow, [0.5], 0.22));
  }

  const vec = (p: P2, z = 0) => V(p[0], p[1], z);
  const straight = (pts: THREE.Vector3[], r: number, m: THREE.Material) => {
    const g = new THREE.Group();
    for (let i = 0; i + 1 < pts.length; i++) g.add(kit.tube([pts[i], pts[i + 1]], r, m, false, 1));
    return g;
  };
  /** 자속 고리. 공극의 모양이 길이마다 달라 길이별로 만들어 두고 하나만 보인다 */
  const loopSet = (lg: number) => {
    const g = new THREE.Group();
    for (const o of OFFSETS) {
      const pts = fluxLoop(o, lg).map((p) => vec(p));
      g.add(straight(pts, 0.02, line));
      const X = x + o;
      const Y = y + o;
      g.add(heads([V(-X, -0.15, 0), V(-X, 0.25, 0)], line, [0.5], 0.25), heads([V(-0.15, Y, 0), V(0.15, Y, 0)], line, [0.5], 0.25),
        heads([V(X, 0.75, 0), V(X, 0.45, 0)], line, [0.5], 0.25), heads([V(0.15, -Y, 0), V(-0.15, -Y, 0)], line, [0.5], 0.25));
    }
    root.add(g);
    return g;
  };
  const loops = new Map<number, THREE.Group>();
  const ensure = (lg: number) => {
    const key = Math.round(lg * 10);
    let g = loops.get(key);
    if (!g) { g = loopSet(key / 10); loops.set(key, g); }
    return g;
  };

  const leak = new THREE.Group();
  const leakMat = mat(P.b, { glow: 0.7, rough: 0.5, opacity: 0.85 });
  for (const [side, reach] of [[1, 0.45], [1, 0.9], [-1, 0.5]] as const) {
    const pts = leakPath(side, reach).map((p) => vec(p, 0.05));
    // 끊어 그어 누설임을 알린다
    for (let i = 0; i < pts.length - 1; i += 2) leak.add(kit.tube([pts[i], pts[i + 1]], 0.018, leakMat, false, 1));
    leak.add(heads([pts[9], pts[11]], leakMat, [0.5], 0.2));
  }
  root.add(leak);

  const [tagN, tagS, tagG, tagMmf] = Array.from({ length: 4 }, () => new THREE.Object3D());
  tagMmf.position.set(-x - 0.5, -0.35, 0.46);
  root.add(tagN, tagS, tagG, tagMmf);

  return {
    view: { az: 16, el: 12, dist: 9.6 },
    object: root,
    labels: [
      { text: '코일 NI', at: tagMmf, off: [-14, 16], facing: [-0.4, 0, 1] },
      { text: '자속 Φ', at: [0, half + 0.22, 0], color: '--ph-b', show: (p) => p.show !== 'mmf' },
      { text: '공극', at: tagG, off: [58, 0], facing: [0.4, 0, 1], show: (p) => p.lg > 0 },
      { text: 'N', at: tagN, color: '--pole-n', off: [24, -4], facing: [0.4, 0, 1], show: (p) => p.lg > 0 && p.show !== 'mmf' },
      { text: 'S', at: tagS, color: '--pole-s', off: [24, 4], facing: [0.4, 0, 1], show: (p) => p.lg > 0 && p.show !== 'mmf' },
      { text: '누설자속', at: [-0.15, -0.35, 0.05], color: '--ph-b', off: [10, 10], show: (p) => p.show === 'leak' },
    ],
    update(_t, p) {
      const g = drawnGap(p.lg) / 2;
      const h = half - t - g;
      upper.scale.y = lower.scale.y = h;
      upper.position.set(x, g + h / 2, 0);
      lower.position.set(x, -g - h / 2, 0);
      const current = ensure(p.lg);
      for (const o of loops.values()) o.visible = o === current && p.show !== 'mmf';
      leak.visible = p.show === 'leak';
      tagG.position.set(x + t / 2, 0, t / 2);
      tagN.position.set(x + t / 2, g + 0.22, t / 2);
      tagS.position.set(x + t / 2, -g - 0.22, t / 2);
    },
  };
};
export default gapCore;

import { THREE, V } from '../../../stage/kit';
import { box, heads, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { A, B, crossings, lines, type Kind, type Spot } from './flux.math';

export interface FluxParams { kind: Kind; /** 닫힌 면의 높이 */ yc: number }
export const R = 0.75;
const DEPTH = 1.6;
const SEEN = 3;

const magnetFlux: SceneFactory<FluxParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  for (const [color, y] of [[P.north, B / 2], [P.south, -B / 2]] as const) root.add(box(2 * A, B, DEPTH, mat(color, { opacity: 0.24, rough: 0.7 }), [0, y, -DEPTH / 2 - 0.02]));
  const lineMat = mat(P.b, { rough: 0.5, glow: 0.3 });
  const sets = (['B', 'H'] as const).map((kind) => {
    const list = lines(kind);
    const g = new THREE.Group();
    for (const l of list) {
      // 멀리 간 부분은 잘라 낸다
      let piece: Spot[] = [];
      const flush = () => {
        if (piece.length > 6) {
          const pts = piece.filter((_, i) => i % 4 === 0 || i === piece.length - 1).map(([x, y]) => V(x, y, 0));
          g.add(kit.tube(pts, 0.014, lineMat, false, pts.length * 3));
          g.add(heads(pts, lineMat, pts.length > 40 ? [0.2, 0.52, 0.8] : [0.5], 0.17));
        }
        piece = [];
      };
      for (const p of l) if (Math.hypot(...p) < SEEN) piece.push(p); else flush();
      flush();
    }
    root.add(g);
    return { kind, g, list };
  });
  const surface = new THREE.Group();
  const tube = veil(kit, new THREE.CylinderGeometry(R, R, 0.36, 48, 1, true).rotateX(Math.PI / 2), P.accent, 0.14);
  const rim = mat(P.text, { rough: 0.7 });
  surface.add(tube);
  for (const z of [0.18, -0.18]) {
    const ring = kit.mesh(new THREE.TorusGeometry(R, 0.012, 8, 96), rim);
    ring.position.z = z;
    surface.add(ring);
  }
  const mark = new THREE.Object3D();
  mark.position.set(R + 0.45, 0, 0);
  surface.add(mark);
  root.add(surface);
  const ball = new THREE.SphereGeometry(0.065, 14, 10);
  // 들어옴은 색이 옅어져도 가릴 수 있게 모양을 네모로 한다
  const cube = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  const dots = ([true, false] as const).map((out) => {
    const m = new THREE.InstancedMesh(out ? ball : cube, mat(out ? P.a : P.accent, { rough: 0.35, glow: out ? 0.35 : 0.1 }), 48);
    m.frustumCulled = false;
    root.add(m);
    return { out, m };
  });
  return {
    view: { az: 14, el: 10, dist: 12 },
    object: root,
    labels: [
      { text: 'N', at: [-A, B - 0.25, 0], color: '--pole-n', off: [-32, 0] },
      { text: 'S', at: [-A, -B + 0.25, 0], color: '--pole-s', off: [-32, 0] },
      { text: '닫힌 면', at: mark },
    ],
    update(_, p) {
      for (const s of sets) s.g.visible = s.kind === p.kind;
      surface.position.y = p.yc;
      const found = crossings(sets[p.kind === 'B' ? 0 : 1].list, p.yc, R);
      for (const d of dots) {
        const at = found.filter((c) => c.out === d.out);
        d.m.count = at.length;
        at.forEach((c, i) => d.m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(c.at[0], c.at[1], 0)));
        d.m.instanceMatrix.needsUpdate = true;
      }
    },
  };
};
export default magnetFlux;

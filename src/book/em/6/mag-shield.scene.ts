import { THREE, V, extrude, ringShape } from '../../../stage/kit';
import { heads } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { LAYERS, lines, percent, solve, type Shape } from './shield-shell.math';

export interface MagShieldParams { mus: number; shape: Shape }
const TALL = 1.4;
/** 바깥 자계 H0 를 나타내는 화살표의 길이 */
const FULL = 1.6;

const magShield: SceneFactory<MagShieldParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const iron = mat(P.steel, { metal: 0.3, rough: 0.6, opacity: 0.72 });
  const lineMat = mat(P.b, { rough: 0.5, glow: 0.35 });
  const tubes = (Object.keys(LAYERS) as Shape[]).map((shape) => {
    const g = new THREE.Group();
    for (const [a, b] of LAYERS[shape]) g.add(kit.mesh(extrude(ringShape(a, b), TALL).rotateX(-Math.PI / 2), iron));
    root.add(g);
    return { shape, g };
  });
  const y = TALL / 2 + 0.03;
  const outer = kit.arrow(P.b, 0.06, 0.32);
  const core = kit.arrow(P.b, 0.06, 0.32);
  outer.set3([-FULL / 2, y, 2.7], [1, 0, 0], FULL);
  root.add(outer, core);
  const made = new Map<string, THREE.Group>();
  const build = (mus: number, shape: Shape) => {
    const g = new THREE.Group();
    for (const l of lines(solve(shape, mus).regions)) {
      const pts = l.filter((_, i) => i % 6 === 0 || i === l.length - 1).map(([x, z]) => V(x, y, z));
      g.add(kit.tube(pts, 0.018, lineMat, false, pts.length * 2));
      g.add(heads(pts, lineMat, [0.16, 0.84], 0.18));
    }
    root.add(g);
    return g;
  };
  return {
    view: { az: 0, el: 54, dist: 11.6 },
    object: root,
    labels: [
      { text: '바깥 자계 H₀', at: [0, y, 2.7], color: '--ph-b', off: [0, 18] },
      { text: (_, p) => `속은 H₀의 ${percent(solve(p.shape, p.mus).ratio)}`, at: [0, y, 0], off: [0, -20] },
    ],
    update(_, p) {
      for (const t of tubes) t.g.visible = t.shape === p.shape;
      const key = `${p.mus} ${p.shape}`;
      let now = made.get(key);
      if (!now) { now = build(p.mus, p.shape); made.set(key, now); }
      for (const [k, g] of made) g.visible = k === key;
      const len = FULL * solve(p.shape, p.mus).ratio;
      core.set3([-len / 2, y + 0.02, 0], [1, 0, 0], len);
    },
  };
};
export default magShield;

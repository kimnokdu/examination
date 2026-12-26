import { THREE, V, type Kit } from '../../../stage/kit';
import { box, grid, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { ATTACH_A, INLET_A, INLET_B, isShared, MID, MID_TOP, POLES, TOP, wires, type P3, type Part } from './premises.math';

export interface PremisesParams {
  pick: 'all' | 'pole' | 'line' | 'drop' | 'inlet' | 'shared';
  /** 갈라진 전선이 중간 전주를 거치는가 */
  mid: boolean;
}

const v = (p: P3) => V(...p);
const pairs = (pts: P3[]) => pts.slice(1).map((b, i) => [v(pts[i]), v(b)] as const);

export default function premises(k: Kit): Scene3D<PremisesParams> {
  const { P } = k;
  const g = new THREE.Group();
  const idle = k.mat(P.iron, { rough: 0.8 });
  const hot = k.mat(P.accent, { glow: 0.6, metal: 0 });
  const wood = k.mat(P.iron, { rough: 0.9, metal: 0 });
  g.add(grid(k, 9, 9, 0));

  const pole = (p: P3, h: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, h, 20), wood);
    m.position.set(p[0], h / 2, p[2]);
    g.add(m);
    return m;
  };
  const poles = POLES.map((p) => pole(p, TOP));
  const mid = pole(MID, MID_TOP);

  const house = (x: number) => {
    const wall = k.mat(P.alu, { rough: 0.85, metal: 0 });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.65, 4).rotateY(Math.PI / 4), k.mat(P.paint, { rough: 0.7 }));
    roof.position.set(x, 2.63, -0.3);
    g.add(box(1.5, 2.3, 1.5, wall, [x, 1.15, -0.3]), roof);
  };
  house(-0.45);
  house(1.95);
  const inlet = (p: P3) => g.add(box(0.2, 0.28, 0.1, k.mat(P.iron, { rough: 0.4 }), [p[0], p[1], p[2] - 0.02]));
  inlet(INLET_A);
  inlet(INLET_B);

  const make = (mid: boolean, key: Exclude<Part, 'pole'>) => {
    const s = struts(pairs(wires(mid)[key]), 0.032, idle);
    g.add(s);
    return s;
  };
  const line = make(false, 'line');
  const drop = make(false, 'drop');
  const side = make(false, 'side');
  const straight = make(false, 'shared');
  const bent = make(true, 'shared');

  const along = (key: Exclude<Part, 'pole'>, i: number, t: number): P3 => {
    const w = wires(false)[key];
    return [0, 1, 2].map((c) => w[i][c] + (w[i + 1][c] - w[i][c]) * t) as P3;
  };
  const is = (p: PremisesParams, ...w: PremisesParams['pick'][]) => w.includes(p.pick);
  return {
    view: { az: 16, el: 20, dist: 12, target: [-0.5, 1.35, -0.3] },
    object: g,
    update(_t, p) {
      mid.visible = p.mid;
      straight.visible = !p.mid;
      bent.visible = p.mid;
      for (const m of poles) m.material = is(p, 'pole') ? hot : wood;
      mid.material = is(p, 'pole') ? hot : wood;
      line.material = is(p, 'line') ? hot : idle;
      drop.material = is(p, 'drop', 'inlet') ? hot : idle;
      side.material = is(p, 'inlet') ? hot : idle;
      straight.material = bent.material = is(p, 'shared') ? hot : idle;
    },
    labels: [
      { text: '지지물(전주)', at: [-3, 1.3, 0], off: [8, 0], facing: [-0.3, 0, 1], show: (p) => is(p, 'all', 'pole') },
      { text: '가공전선로', at: [-3, TOP + 0.05, -1.6], off: [0, -12], show: (p) => is(p, 'all', 'line') },
      { text: '가공인입선', at: along('drop', 0, 0.5), off: [0, -14], show: (p) => is(p, 'all', 'drop') },
      { text: '붙임점', at: ATTACH_A, off: [14, -12], show: (p) => is(p, 'drop', 'inlet') },
      { text: '옆면의 전선', facing: [0, 0.3, 1], at: [-0.95, 1.45, 0.75], off: [-46, 8], show: (p) => is(p, 'inlet') },
      { text: '인입구', facing: [0, 0.3, 1], at: INLET_A, off: [0, 18], show: (p) => is(p, 'inlet', 'shared') },
      { text: '이웃 연결 인입선', at: along('shared', 0, 0.5), off: [6, -16], show: (p) => is(p, 'shared') && isShared(p.mid) },
      { text: '지지물을 거친 전선', at: [MID[0], MID_TOP, MID[2]], off: [6, -16], show: (p) => is(p, 'shared') && !isShared(p.mid) },
      { text: '수용장소 A', facing: [0, 0.3, 1], at: [-0.45, 0.25, 0.5], off: [0, 4], show: (p) => is(p, 'all', 'shared') },
      { text: '수용장소 B', facing: [0, 0.3, 1], at: [1.95, 0.25, 0.5], off: [0, 4], show: (p) => is(p, 'all', 'shared') },
    ],
  };
}

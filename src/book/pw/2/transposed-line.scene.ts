import { THREE, V, type Kit } from '../../../stage/kit';
import { evenly, grid, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { SLOT_X, slot, wirePath, WIRE_Y, Z_EDGE } from './line-constants.math';

export interface LineParams {
  /** 연가를 했는가 */
  transposed: boolean;
  /** 따라가 볼 상(0 a, 1 b, 2 c). -1 이면 모두 */
  follow: number;
}

const NAMES = ['a', 'b', 'c'] as const;
const POST = 1.6;
const ARM = WIRE_Y - 0.2;

export default function transposedLine(k: Kit): Scene3D<LineParams> {
  const { P } = k;
  const g = new THREE.Group();
  g.add(grid(k, 7, 14, -0.45));

  // 지지물: 양 끝과 구간의 경계마다 문 모양 틀 하나
  const steel = k.mat(P.steel, { metal: 0.45, rough: 0.5 });
  const bars: [THREE.Vector3, THREE.Vector3][] = [];
  const insulators: [THREE.Vector3, THREE.Vector3][] = [];
  for (const z of Z_EDGE) {
    for (const x of [-POST, POST]) bars.push([V(x, -0.45, z), V(x, ARM + 0.12, z)]);
    bars.push([V(-POST, ARM, z), V(POST, ARM, z)]);
    for (const x of SLOT_X) insulators.push([V(x, ARM, z), V(x, WIRE_Y, z)]);
  }
  g.add(struts(bars, 0.035, steel), struts(insulators, 0.05, k.mat(P.muted, { rough: 0.35 })));

  const color = [P.a, P.b, P.c];
  const wires = NAMES.map((name, p) => {
    const make = (transposed: boolean) => {
      const pts = evenly(wirePath(p, transposed).map((q) => V(...q)), 150);
      const strong = k.tube(pts, 0.055, k.mat(color[p], { rough: 0.4, metal: 0.2, glow: 0.12 }), false, 220);
      const faint = k.tube(pts, 0.03, k.mat(color[p], { rough: 0.6, opacity: 0.25 }), false, 220);
      g.add(strong, faint);
      return { strong, faint };
    };
    return { name, on: make(true), off: make(false) };
  });

  const labels: Label<LineParams>[] = [];
  NAMES.forEach((name, p) => {
    labels.push({ text: name, at: [SLOT_X[p], WIRE_Y, Z_EDGE[0] + 0.25], color: `--ph-${name}` });
    // 뒤쪽 끝에는 연가했으면 옮겨 앉은 자리에 적는다
    for (const transposed of [true, false]) labels.push({ text: name, at: [SLOT_X[slot(p, 2, transposed)], WIRE_Y, Z_EDGE[3] - 0.25], color: `--ph-${name}`, show: (q) => q.transposed === transposed });
  });
  for (const i of [0, 1, 2]) labels.push({ text: `${i + 1}구간`, at: [POST + 0.4, -0.45, (Z_EDGE[i] + Z_EDGE[i + 1]) / 2], facing: [1, 1, 0] });

  return {
    view: { az: 40, el: 30, dist: 13 },
    object: g,
    labels,
    update(_t, p) {
      wires.forEach((w, i) => {
        const chosen = p.follow < 0 || p.follow === i;
        for (const [set, mine] of [[w.on, p.transposed], [w.off, !p.transposed]] as const) {
          set.strong.visible = mine && chosen;
          set.faint.visible = mine && !chosen;
        }
      });
    },
  };
}

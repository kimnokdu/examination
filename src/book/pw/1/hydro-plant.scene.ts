import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, dim, grid } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { bead, bent, pipe, slab, spiral, turbineSet, water } from './parts/plant';

export interface PlantParams {
  /** 가리키는 곳 */
  pick: 'all' | 'reservoir' | 'pipe' | 'turbine' | 'generator' | 'tail' | 'head';
}

const TOP = 1.45; // 저수지 수면
const TAIL = -1.25; // 방수면
const YT = -0.85; // 수차 높이
const R = 0.52; // 케이싱 반지름

/** 댐수로식을 줄여 그린 발전소. 물은 왼쪽 위에서 오른쪽 아래로 흐른다 */
export default function hydroPlant(k: Kit): Scene3D<PlantParams> {
  const { P } = k;
  const g = new THREE.Group();
  const ground = k.mat(P.iron, { rough: 0.95, metal: 0 });
  const concrete = k.mat(P.alu, { rough: 0.8, metal: 0 });
  g.add(slab([[-4, -2], [3, -2], [3, -1.75], [0.9, -1.75], [0.5, -1.15], [-0.8, -1.05], [-2.6, 0.4], [-4, 0.4]], -1.7, -0.75, ground));
  g.add(slab([[-4, -2], [3, -2], [3, -1.78], [-4, -1.78]], -0.75, 1, ground));
  g.add(slab([[-2.75, -1.2], [-2.05, -1.2], [-2.5, 1.65], [-2.75, 1.65]], -0.75, 1, concrete));
  const reservoir = box(1.25, 1.05, 1.7, water(k), [-3.375, TOP - 0.525, 0.12], 0);
  const tail = box(2.1, TAIL + 1.75, 1.7, water(k), [1.95, (TAIL - 1.75) / 2, 0.12], 0);
  g.add(reservoir, tail);

  const { group: set, spin } = turbineSet(k, 0.95);
  set.position.set(0, YT, 0);
  g.add(set);
  const casing = spiral(k, R, 0.17, k.mat(P.steel, { opacity: 0.45, metal: 0.4, side: THREE.DoubleSide }));
  casing.position.y = YT;
  g.add(casing);

  // 수압관: 취수구 → 케이싱 입구(앞쪽, +x 로 들어간다)
  const inPts = [V(-3, 0.85, R), V(-2.35, 0.85, R), V(-0.85, YT, R), V(0, YT, R)];
  g.add(pipe(k, bent(inPts), 0.17));
  const inflow = new Beads(bent(inPts), bead(k), { n: 18, r: 0.075 });
  // 케이싱에서 안으로 감겨 들어가 아래로 빠진다
  const whirl = Array.from({ length: 30 }, (_, i) => { const u = i / 29; const th = u * Math.PI * 1.3; const r = R * (1 - 0.85 * u); return V(r * Math.sin(th), YT - 0.12 * u * u, r * Math.cos(th)); });
  const outPts = [V(0, YT - 0.1, 0), V(0, -1.5, 0), V(1.35, -1.5, 0)];
  g.add(pipe(k, bent(outPts), 0.2));
  const inner = new Beads(whirl, bead(k), { n: 6, r: 0.055 });
  const outflow = new Beads(bent(outPts), bead(k), { n: 9, r: 0.075 });
  g.add(inflow, inner, outflow);

  // 발전소 건물(속이 보이게)
  const wall = k.mat(P.muted, { opacity: 0.16, side: THREE.DoubleSide });
  g.add(box(1.5, 1.6, 1.5, wall, [0, -0.3, 0], 0));
  // 지붕은 테두리만: 위에서 내려다볼 때 속이 가리지 않는다
  const trim = k.mat(P.muted, { rough: 0.7 });
  for (const s of [-0.76, 0.76]) g.add(box(1.56, 0.06, 0.06, trim, [0, 0.52, s], 0), box(0.06, 0.06, 1.56, trim, [s, 0.52, 0], 0));
  g.add(grid(k, 8, 8, -2.02));

  const head = dim(k, V(2.45, TAIL, 0.9), V(2.45, TOP, 0.9), P.text, 0.018);
  const level = box(5.4, 0.015, 0.015, k.mat(P.text), [-0.25, TOP, 0.9], 0);
  g.add(head, level);

  const on = (...which: PlantParams['pick'][]) => (p: PlantParams) => p.pick === 'all' || which.includes(p.pick);
  return {
    view: { az: 18, el: 14, dist: 12.5, target: [-0.45, -0.15, 0] },
    object: g,
    update(t, p) {
      // 수면선과 치수선은 다른 장면에서는 부품 앞을 가로지르므로 감춘다
      head.visible = level.visible = p.pick === 'all' || p.pick === 'head';
      spin.rotation.y = t * 2.6;
      inflow.move(t * 0.16);
      inner.move(t * 0.5);
      outflow.move(t * 0.24);
    },
    labels: [
      { text: '저수지', at: [-3.4, TOP, 0.6], off: [0, -14], show: on('reservoir') },
      { text: '취수구', at: [-3.55, 0.85, 1], off: [0, 8], show: (p) => p.pick === 'reservoir' },
      { text: '댐', at: [-2.62, 1.65, 0.2], off: [18, -10], show: on('reservoir') },
      { text: '수압관', at: [-1.6, -0.02, R], off: [34, -6], facing: [0.3, 0, 1], show: on('pipe') },
      { text: '수차', at: [R, YT, 0], off: [30, -4], facing: [0.3, 0, 1], show: on('turbine') },
      { text: '발전기', at: [0, YT + 1.15, 0.3], off: [36, -12], show: on('generator') },
      { text: '흡출관', at: [0.45, -1.5, 0.2], off: [6, 30], show: (p) => p.pick === 'tail' },
      { text: '방수로', at: [1.9, TAIL, 0.6], off: [0, -14], show: on('tail') },
      { text: '총낙차', at: [2.45, 0.2, 0.9], off: [-28, 0], show: on('head') },
    ],
  };
}

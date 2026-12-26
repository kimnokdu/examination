import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, dim, grid } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { bead, bent, pipe, slab, turbineSet, water } from './parts/plant';
import { surgeLevel, SWING } from './surge.math';

export interface SurgeParams {
  /** 밸브를 닫는 장면인가 */
  closing: boolean;
  pick: 'all' | 'dam' | 'tunnel' | 'tank' | 'penstock';
}

const TOP = 0.85; // 저수지 수면
const TX = 0.3; // 조압수조의 자리
const R = 0.34;
/** 밸브는 1초 뒤에 닫힌다 */
const SHUT = 1;

export default function surgePlant(k: Kit): Scene3D<SurgeParams> {
  const { P } = k;
  const g = new THREE.Group();
  const ground = k.mat(P.iron, { rough: 0.95, metal: 0 });
  const concrete = k.mat(P.alu, { rough: 0.8, metal: 0 });
  g.add(slab([[-4, -2.1], [3.9, -2.1], [3.9, -1.9], [2.2, -1.9], [0.4, -0.2], [-2.4, -0.1], [-4, -0.1]], -1.5, -0.55, ground));
  g.add(slab([[-4, -2.1], [3.9, -2.1], [3.9, -1.92], [-4, -1.92]], -0.55, 0.9, ground));
  g.add(slab([[-2.95, -0.2], [-2.2, -0.2], [-2.7, 1.15], [-2.95, 1.15]], -0.55, 0.9, concrete));
  g.add(box(1.05, TOP + 0.1, 1.45, water(k), [-3.475, (TOP - 0.1) / 2, 0.17], 0));
  // 방수로
  g.add(box(0.95, 0.4, 1.3, water(k), [3.4, -1.72, 0.17], 0));

  const tunnel = [V(-3.1, 0.25, 0), V(-2.3, 0.2, 0), V(TX, 0.02, 0)];
  const stock = [V(TX, 0.02, 0), V(0.75, -0.1, 0), V(2.1, -1.45, 0), V(2.75, -1.45, 0)];
  g.add(pipe(k, bent(tunnel), 0.15), pipe(k, bent(stock), 0.15));
  const inTunnel = new Beads(bent(tunnel), bead(k), { n: 16, r: 0.07 });
  const inStock = new Beads(bent(stock), bead(k), { n: 13, r: 0.07 });
  g.add(inTunnel, inStock);

  // 조압수조: 속이 비치는 통과 그 안의 물
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.3, 40, 1, true), k.mat(P.steel, { opacity: 0.3, metal: 0.3, side: THREE.DoubleSide }));
  wall.position.set(TX, 1.15, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.03, 8, 40).rotateX(Math.PI / 2), k.mat(P.muted));
  rim.position.set(TX, 2.3, 0);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.03, 1, 40), water(k, 0.6));
  const face = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.03, 40), bead(k));
  g.add(wall, rim, col, face);
  g.add(box(6.6, 0.014, 0.014, k.mat(P.text), [-0.4, TOP, 0.55], 0));

  // 밸브와 발전소
  const open = k.mat(P.steel, { metal: 0.5, rough: 0.4 });
  const closed = k.mat(P.north, { rough: 0.45 });
  const valve = box(0.2, 0.46, 0.46, open, [2.45, -1.45, 0]);
  g.add(valve);
  const { group: set, spin } = turbineSet(k, 0.55);
  set.position.set(2.95, -1.45, 0);
  g.add(set);
  g.add(box(0.95, 1.2, 1.1, k.mat(P.muted, { opacity: 0.16, side: THREE.DoubleSide }), [2.95, -1.2, 0], 0));
  g.add(grid(k, 9, 9, -2.12));
  const swing = dim(k, V(TX + 0.62, TOP + SWING.low, 0), V(TX + 0.62, TOP + SWING.high, 0), P.text, 0.014);
  g.add(swing);

  const is = (p: SurgeParams, ...w: SurgeParams['pick'][]) => p.pick === 'all' || w.includes(p.pick);
  return {
    view: { az: 12, el: 12, dist: 14, target: [-0.1, 0, 0] },
    object: g,
    update(t, p) {
      const tau = p.closing ? t % 8 : 0;
      const u = tau - SHUT;
      const z = surgeLevel(u);
      const run = p.closing ? Math.min(tau, SHUT) : t;
      const level = TOP + z;
      col.scale.y = level - 0.02;
      col.position.set(TX, (level + 0.02) / 2, 0);
      face.position.set(TX, level, 0);
      // 압력수로의 물은 수조 수위가 변하는 만큼만 움직인다: 오를 때는 앞으로, 내릴 때는 거꾸로
      const extra = p.closing && u > 0 ? (z - surgeLevel(0)) / 1.2 : 0;
      inTunnel.move((run + extra) * 0.14);
      inStock.move(run * 0.3);
      spin.rotation.y = run * 2.6;
      valve.material = p.closing && u > 0 ? closed : open;
      swing.visible = p.closing;
    },
    labels: [
      { text: '댐', at: [-2.78, 1.15, 0.3], off: [6, -14], show: (p) => is(p, 'dam') },
      { text: '저수지', at: [-3.5, TOP, 0.5], off: [6, 16], show: (p) => is(p, 'dam') },
      { text: '취수구', at: [-3.6, 0.25, 0.9], off: [0, 8], show: (p) => p.pick === 'dam' },
      { text: '압력수로', at: [-1.2, 0.12, 0.1], off: [0, 24], show: (p) => is(p, 'tunnel', 'tank') },
      { text: '조압수조', at: [TX, 2.3, 0], off: [0, -16], show: (p) => is(p, 'tank') },
      { text: '수압관', at: [1.45, -0.8, 0.1], off: [34, -6], show: (p) => is(p, 'penstock') },
      { text: (t, p) => (p.closing && (t % 8) > SHUT ? '밸브 닫힘' : '밸브'), at: [2.45, -1.2, 0.2], off: [2, -34], show: (p) => is(p, 'penstock', 'tank') },
      { text: '발전소', at: [2.95, -1.9, 0.6], off: [0, 14], show: (p) => is(p, 'penstock') },
      { text: '수위 진동', at: [TX + 0.62, TOP + 0.4, 0], off: [40, 0], show: (p) => p.closing },
      { text: '저수지 수위', at: [-0.95, TOP, 0.55], off: [0, -12], show: (p) => p.pick === 'tank' },
    ],
  };
}

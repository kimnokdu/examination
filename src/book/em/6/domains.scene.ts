import { THREE, V } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { CELLS, magnetization, NX, NY, NZ, state } from './domains.math';

export interface DomainParams { /** 외부 자계의 세기 0~1 */ h: number }
const GAP = 0.5;
const at = (i: number, j: number, k: number) => V((i - (NX - 1) / 2) * GAP, (j - (NY - 1) / 2) * GAP, (k - (NZ - 1) / 2) * 0.7);

const domains: SceneFactory<DomainParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const north = mat(P.north, { rough: 0.4, glow: 0.2 });
  const south = mat(P.south, { rough: 0.4, glow: 0.2 });
  const cone = new THREE.ConeGeometry(0.12, 0.23, 10);
  const tile = mat(P.accent, { opacity: 0.22, rough: 0.9, side: THREE.DoubleSide });
  const needles = CELLS.map((c) => {
    const g = new THREE.Group();
    const a = kit.mesh(cone, north);
    const b = kit.mesh(cone, south);
    a.position.y = 0.115;
    b.position.y = -0.115;
    b.rotation.z = Math.PI;
    g.add(a, b);
    g.position.copy(at(c.i, c.j, c.k));
    root.add(g);
    return g;
  });
  // 자계에 유리한 자구가 차지한 자리를 뒤판에 칠한다
  const tiles = CELLS.filter((c) => c.k === 0).map((c) => {
    const p = at(c.i, c.j, 0);
    const m = box(GAP * 0.94, GAP * 0.94, 0.04, tile, [p.x, p.y, -0.62], 0);
    root.add(m);
    return m;
  });
  const field = kit.arrow(P.b, 0.07, 0.34);
  const sum = kit.arrow(P.c, 0.09, 0.36);
  root.add(field, sum);
  const top = (NY * GAP) / 2;
  return {
    view: { az: 16, el: 14, dist: 10.6 },
    object: root,
    labels: [
      { text: (_, p) => (p.h > 0 ? '외부 자계 H' : '외부 자계 없음'), at: [0, top + 0.3, 0], color: '--ph-b', off: [0, -16] },
      { text: (_, p) => (p.h > 0 ? '자화 J' : 'J = 0'), at: [0, -top - 0.25, 0], color: '--ph-c', off: [0, 20] },
    ],
    update(_, p) {
      const now = state(p.h);
      needles.forEach((n, i) => { n.rotation.z = ((now[i].angle - 90) * Math.PI) / 180; });
      tiles.forEach((t, i) => { t.visible = now[i].won; });
      const len = 3.2 * p.h;
      field.set3([-len / 2, top + 0.22, 0], [1, 0, 0], len);
      const j = 3.2 * magnetization(p.h);
      sum.set3([-j / 2, -top - 0.22, 0], [1, 0, 0], j);
    },
  };
};
export default domains;

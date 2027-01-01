import { THREE, V } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { FACE, N, faceCount, polarization, turned, type Kind } from './polarize.math';

export interface PolarizeParams {
  /** 전계의 세기(막대 끝이 1) */
  s: number;
  kind: Kind;
}

/** 유전체의 반 너비(전계 방향), 반 높이, 반 깊이, 판의 자리 */
const [X, Y, Z, PX] = [1.7, 1.2, 0.8, 2.45];
/** 쌍극자의 두 전하 사이 */
const L = 0.62;

/** 평행판 사이의 유전체. 속의 쌍극자가 돌아서거나 늘어나고, 양 겉면에 분극전하가 남는다 */
const polarizeScene: SceneFactory<PolarizeParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const plate = mat(P.steel, { metal: 0.2, rough: 0.6, opacity: 0.45 });
  root.add(box(0.1, 2 * Y + 0.2, 2 * Z + 0.2, plate, [-PX, 0, 0]), box(0.1, 2 * Y + 0.2, 2 * Z + 0.2, plate, [PX, 0, 0]));
  root.add(box(2 * X, 2 * Y, 2 * Z, mat(P.accent, { opacity: 0.1, rough: 0.9 })));
  const rim = mat(P.muted, { rough: 0.7 });
  const c = (x: number, y: number, z: number) => V(x * X, y * Y, z * Z);
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) edges.push([c(-1, a, b), c(1, a, b)], [c(a, -1, b), c(a, 1, b)], [c(a, b, -1), c(a, b, 1)]);
  root.add(struts(edges, 0.012, rim));

  const many = (geo: THREE.BufferGeometry, color: string, n: number, glow = 0.2) => {
    const m = new THREE.InstancedMesh(geo, mat(color, { rough: 0.45, metal: 0, glow }), n);
    m.frustumCulled = false;
    root.add(m);
    return m;
  };
  const ball = new THREE.SphereGeometry(0.11, 14, 10);
  const plus = many(ball, P.north, N);
  const minus = many(ball, P.south, N);
  const bond = many(new THREE.CylinderGeometry(0.026, 0.026, 1, 8), P.muted, N, 0);
  // 전계가 없으면 +와 −가 겹친 원자: 전하를 띠지 않은 알로 보인다
  const atom = many(new THREE.SphereGeometry(0.13, 14, 10), P.muted, N, 0);
  // 겉면의 분극전하: 쌍극자의 알보다 크고 납작한 고리 없이 겉면 바로 밖에 놓는다
  const dot = new THREE.SphereGeometry(0.075, 12, 10);
  const facePlus = many(dot, P.north, FACE);
  const faceMinus = many(dot, P.south, FACE);
  // 걸어 준 전계: 유전체 위를 +판에서 −판으로 지난다
  const arrows = [-0.55, 0.55].map((z) => { const a = kit.arrow(P.a, 0.05, 0.24); root.add(a); return { a, z }; });

  const at = (i: number) => V(((i % 3) - 1) * 1.08, (Math.floor(i / 3) % 3 - 1) * 0.76, (Math.floor(i / 9) - 0.5) * 0.82);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = V(0, 1, 0);

  return {
    view: { az: 20, el: 20, dist: 12 },
    object: root,
    labels: [
      { text: '+판', at: [-PX, Y + 0.1, Z], color: '--pole-n', off: [-6, -14] },
      { text: '−판', at: [PX, Y + 0.1, Z], color: '--pole-s', off: [6, -14] },
      { text: '전계 E', at: [0, Y + 0.38, 0.55], color: '--ph-a', off: [0, -16], show: (p) => p.s > 0 },
      { text: '유전체', at: [0, -Y, Z], color: '--accent', off: [0, 20] },
      { text: '−분극전하', at: [-X, -Y, Z], color: '--pole-s', off: [-4, 20], facing: [-1, 0, 2], show: (p) => faceCount(p.s) > 0 },
      { text: '+분극전하', at: [X, -Y, Z], color: '--pole-n', off: [4, 20], facing: [1, 0, 2], show: (p) => faceCount(p.s) > 0 },
    ],
    update(_, p) {
      const dirs = p.kind === 'turn' ? turned(p.s) : null;
      const gap = p.kind === 'turn' ? L : L * polarization(p.s);
      for (let i = 0; i < N; i++) {
        const o = at(i);
        const d = dirs ? V(...dirs[i]) : V(1, 0, 0);
        plus.setMatrixAt(i, m4.makeTranslation(o.x + (d.x * gap) / 2, o.y + (d.y * gap) / 2, o.z + (d.z * gap) / 2));
        minus.setMatrixAt(i, m4.makeTranslation(o.x - (d.x * gap) / 2, o.y - (d.y * gap) / 2, o.z - (d.z * gap) / 2));
        atom.setMatrixAt(i, m4.makeTranslation(o.x, o.y, o.z));
        bond.setMatrixAt(i, m4.compose(o, q.setFromUnitVectors(up, d), V(1, Math.max(0.001, gap), 1)));
      }
      const n = faceCount(p.s);
      facePlus.count = n;
      faceMinus.count = n;
      for (let i = 0; i < n; i++) {
        // 4줄 5칸에 고르게. 알이 적을 때에도 한쪽으로 몰리지 않는다
        const k = (i * 7) % FACE;
        const y = ((Math.floor(k / 5) + 0.5) / 4) * 2 * Y - Y;
        const z = (((k % 5) + 0.5) / 5) * 2 * Z - Z;
        facePlus.setMatrixAt(i, m4.makeTranslation(X + 0.09, y, z));
        faceMinus.setMatrixAt(i, m4.makeTranslation(-X - 0.09, y, z));
      }
      const whole = gap < 0.01;
      atom.visible = whole;
      for (const m of [plus, minus, bond]) m.visible = !whole;
      for (const m of [plus, minus, bond, atom, facePlus, faceMinus]) m.instanceMatrix.needsUpdate = true;
      const len = 2.6 * p.s;
      for (const { a, z } of arrows) a.set3([-len / 2, Y + 0.38, z], [1, 0, 0], len);
    },
  };
};
export default polarizeScene;

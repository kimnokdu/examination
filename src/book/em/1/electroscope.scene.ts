import { THREE, V, type Kit } from '../../../stage/kit';
import { box, charge, ring, turned, veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { counts, leafAngle, MARKS, type ScopeState } from './electroscope.math';

/** 금박이 달린 곳, 금속판의 높이, 금박의 길이 */
const [HINGE, PLATE, LEN] = [1.3, 2.55, 1.15];
const rodY = (d: number) => PLATE + 0.3 + d;

export default function electroscope(k: Kit): Scene3D<ScopeState> {
  const { P } = k;
  const root = new THREE.Group();
  const metal = k.mat(P.alu, { metal: 0.6, rough: 0.35 });
  const gold = k.mat(P.copper, { metal: 0.55, rough: 0.4 });

  // 유리병과 받침, 마개
  const jar = veil(k, new THREE.CylinderGeometry(1.25, 1.25, 2, 48, 1, true), P.accent, 0.1);
  jar.position.y = 0.75;
  const rim = ring(1.25, k.mat(P.muted));
  rim.position.y = 1.75;
  root.add(jar, rim, turned([[0, -0.45], [1.35, -0.45], [1.35, -0.25], [0, -0.25]], k.mat(P.steel)), turned([[0, 1.62], [0.32, 1.62], [0.32, 1.9], [0, 1.9]], k.mat(P.muted, { rough: 0.8 })));
  // 금속 막대와 판
  const stem = k.mesh(new THREE.CylinderGeometry(0.06, 0.06, PLATE - HINGE, 16), metal);
  stem.position.y = (PLATE + HINGE) / 2;
  const plate = k.mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.1, 48), metal);
  plate.position.y = PLATE;
  root.add(stem, plate);

  const leaves = [-1, 1].map((side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.05, HINGE, 0);
    g.add(box(0.04, LEN, 0.42, gold, [0, -LEN / 2, 0], 0));
    root.add(g);
    return { side, g };
  });

  /** ± 가 다 보이도록 두 가지를 마련해 두고 부호에 맞는 것을 켠다 */
  const marks = (n: number, r: number) => Array.from({ length: n }, () => {
    const pair = [charge(k, 1, r), charge(k, -1, r)];
    const g = new THREE.Group();
    g.add(...pair);
    root.add(g);
    return { g, set: (q: number) => { g.visible = q !== 0; pair[0].visible = q > 0; pair[1].visible = q < 0; } };
  });
  const onPlate = marks(MARKS.plate, 0.085);
  const onLeaf = [marks(MARKS.leaf, 0.08), marks(MARKS.leaf, 0.08)];

  const rod = new THREE.Group();
  rod.add(k.mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.2, 24).rotateZ(Math.PI / 2), k.mat(P.muted, { rough: 0.5 })));
  root.add(rod);
  const onRod = marks(8, 0.085);

  // 손가락과, 전자가 간 쪽
  const finger = k.mesh(new THREE.CapsuleGeometry(0.17, 1.1, 8, 20), k.mat(P.copper, { rough: 0.9, metal: 0, opacity: 0.75 }));
  const from = V(0.7, PLATE, 0.25);
  const out = V(0.85, -0.45, 0.3).normalize();
  finger.position.copy(from).addScaledVector(out, 0.72);
  finger.quaternion.setFromUnitVectors(V(0, 1, 0), out);
  const flow = k.arrow(P.south, 0.04, 0.2);
  root.add(finger, flow);

  return {
    view: { az: 14, el: 14, dist: 12, target: [0.15, 1.9, 0] },
    object: root,
    labels: [
      // 판, 금박, 병의 이름은 축에 달고 화면에서 옆으로 비킨다. 돌려도 제 것을 덮지 않는다
      { text: '금속판', at: [0, PLATE, 0], off: [-76, 6] },
      { text: '금박', at: [0, HINGE - 0.8, 0], off: [-58, 6] },
      { text: '유리병', at: [0, 0.1, 0], off: [88, 0] },
      { text: (_, p) => (p.sign < 0 ? '음(−)전하 막대' : '양(+)전하 막대'), at: rod, off: [0, -28], show: (p) => p.rod },
      { text: '손가락(접지)', at: [2, 1.8, 0.6], off: [-6, 22], show: (p) => p.ground },
      { text: '전자가 간 쪽', at: [1.75, PLATE + 0.05, 0.55], off: [30, -8], color: '--pole-s', show: (p) => p.ground },
    ],
    update(_, p) {
      const n = counts(p);
      const a = leafAngle(p);
      for (const { side, g } of leaves) g.rotation.z = side * a;
      onPlate.forEach((m, i) => {
        const count = Math.abs(n.plate);
        m.set(i < count ? Math.sign(n.plate) : 0);
        const t = (i / Math.max(1, count)) * 2 * Math.PI + 0.3;
        m.g.position.set(0.58 * Math.cos(t), PLATE + 0.14, 0.58 * Math.sin(t));
      });
      onLeaf.forEach((list, j) => {
        const side = j ? 1 : -1;
        const count = Math.abs(n.each);
        list.forEach((m, i) => {
          m.set(i < count ? Math.sign(n.each) : 0);
          const s = LEN * (1 - (i + 0.5) * 0.23);
          // 금박의 바깥면에 붙인다
          m.g.position.set(side * (0.05 + s * Math.sin(a) + 0.09 * Math.cos(a)), HINGE - s * Math.cos(a) + 0.09 * Math.sin(a), 0);
        });
      });
      rod.visible = p.rod;
      rod.position.set(0, rodY(p.d), 0);
      onRod.forEach((m, i) => {
        m.set(p.rod ? p.sign : 0);
        m.g.position.set(-0.9 + (i * 1.8) / 7, rodY(p.d) - 0.15, 0.04);
      });
      finger.visible = p.ground;
      // 음의 막대는 전자를 밀어 손가락 쪽으로 보내고, 양의 막대는 끌어온다
      const start = from.clone().add(V(0.2, 0.48, 0.1));
      if (p.sign < 0) flow.set3(start, out, 1);
      else flow.set3(start.clone().addScaledVector(out, 1), out.clone().negate(), 1);
      flow.visible = p.ground;
    },
  };
}

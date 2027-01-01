import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { buryDepth } from './underground.math';

export interface BuriedParams { heavy: boolean }

/** 1 m 의 길이 */
export const S = 1.5;
const X = [-2.1, 0, 2.1];
const LEN = 2.0; // 그림에 보이는 전선로의 길이(z)
/** 암거의 이름표는 암거가 앞이나 옆에 보일 때만 또렷하게 한다 */
const AHEAD: [number, number, number] = [0.86, 0, 0.51];

export default function buried(k: Kit): Scene3D<BuriedParams> {
  const { P } = k;
  const g = new THREE.Group();
  // 땅: 속이 비치는 덩어리
  g.add(box(6.4, 2.5, LEN, k.mat(P.iron, { opacity: 0.12, rough: 1, metal: 0, side: THREE.DoubleSide }), [0, -1.25, 0], 0));
  const road = box(6.4, 0.06, LEN, k.mat(P.iron, { opacity: 0.75, rough: 1 }), [0, -0.03, 0], 0);
  const grass = box(6.4, 0.04, LEN, k.mat(P.accent, { opacity: 0.16 }), [0, -0.02, 0], 0);
  g.add(road, grass);
  // 중량물: 트럭
  const truck = new THREE.Group();
  const paint = k.mat(P.paint, { rough: 0.4 });
  truck.add(box(1.0, 0.45, 0.6, paint, [0, 0.5, 0]), box(0.35, 0.5, 0.6, k.mat(P.steel), [0.72, 0.45, 0]));
  for (const x of [-0.3, 0.3, 0.75]) for (const z of [-0.3, 0.3]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 16).rotateX(Math.PI / 2), k.mat(P.iron, { rough: 0.9 }));
    w.position.set(x, 0.2, z);
    truck.add(w);
  }
  truck.position.set(-0.9, -0.06, -0.3); // 바퀴가 지표(0)에 닿는다
  g.add(truck);

  const concrete = k.mat(P.alu, { rough: 0.85, metal: 0 });
  const shell = k.mat(P.alu, { rough: 0.85, metal: 0, opacity: 0.45 });
  const sheath = k.mat(P.iron, { rough: 0.7 });
  const copper = k.mat(P.copper, { metal: 0.7, rough: 0.35 });
  const cable = (into: THREE.Group, x: number, y: number) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, LEN, 16).rotateX(Math.PI / 2), sheath);
    s.position.set(x, y, 0);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, LEN + 0.06, 12).rotateX(Math.PI / 2), copper);
    c.position.set(x, y, 0);
    into.add(s, c);
  };
  // 직접 매설식: 트로프(바닥, 두 벽, 뚜껑)에 넣은 케이블. 원점은 뚜껑의 윗면
  const trough = new THREE.Group();
  trough.add(box(0.7, 0.07, LEN, concrete, [0, -0.035, 0], 0), box(0.7, 0.07, LEN, concrete, [0, -0.335, 0], 0));
  for (const x of [-0.31, 0.31]) trough.add(box(0.08, 0.23, LEN, shell, [x, -0.185, 0], 0));
  for (const x of [-0.16, 0.04]) cable(trough, x, -0.225);
  trough.position.x = X[0];
  // 관로식: 관 넷을 묻은 관로. 원점은 관로의 윗면
  const duct = new THREE.Group();
  duct.add(box(0.9, 0.7, LEN, shell, [0, -0.35, 0], 0));
  const pipe = k.mat(P.steel, { opacity: 0.55, side: THREE.DoubleSide });
  for (const x of [-0.2, 0.2]) for (const y of [-0.18, -0.52]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, LEN + 0.04, 20, 1, true).rotateX(Math.PI / 2), pipe);
    m.position.set(x, y, 0);
    duct.add(m);
    if (y < -0.3) cable(duct, x, y - 0.05);
  }
  duct.position.x = X[1];
  // 암거식: 사람이 들어가 다루는 콘크리트 통로와 선반
  const culvert = new THREE.Group();
  culvert.add(box(1.5, 0.14, LEN, concrete, [0, -0.07, 0], 0), box(1.5, 0.14, LEN, concrete, [0, -1.63, 0], 0));
  for (const x of [-0.68, 0.68]) culvert.add(box(0.14, 1.42, LEN, shell, [x, -0.85, 0], 0));
  for (const y of [-0.6, -1.15]) for (const side of [-1, 1]) {
    culvert.add(box(0.36, 0.04, LEN, k.mat(P.steel), [side * 0.43, y, 0], 0));
    cable(culvert, side * 0.45, y + 0.1);
  }
  culvert.position.set(X[2], -0.45, 0);
  g.add(trough, duct, culvert);

  // 매설 깊이의 치수선: 지표에서 보호물의 윗면까지
  const dimMat = k.mat(P.accent);
  const front = LEN / 2 + 0.05;
  const dims = [X[0], X[1]].map((x) => {
    const at = x - 0.55;
    const line = struts([[V(0, 0, 0), V(0, -1, 0)]], 0.015, dimMat, 6);
    const foot = box(0.7, 0.025, 0.025, dimMat, [0.3, 0, 0], 0);
    const head = box(0.22, 0.025, 0.025, dimMat, [0, 0, 0], 0);
    const set = new THREE.Group();
    set.add(line, foot, head);
    set.position.set(at, 0, front);
    const tag = new THREE.Object3D();
    tag.position.set(at, 0, front);
    g.add(set, tag);
    return { line, foot, tag };
  });

  const text = (name: string) => (_t: number, p: BuriedParams) => `${name} ${buryDepth(p.heavy).toFixed(1)} m`;

  return {
    view: { az: 14, el: 12, dist: 12.5, target: [0, -0.75, 0] },
    object: g,
    update(_t, p) {
      const d = buryDepth(p.heavy) * S;
      road.visible = p.heavy;
      truck.visible = p.heavy;
      grass.visible = !p.heavy;
      trough.position.y = -d;
      duct.position.y = -d;
      for (const { line, foot, tag } of dims) {
        line.scale.y = d;
        foot.position.y = -d;
        // 두 깊이 이름표는 옆에서 볼 때 겹치지 않게 높이를 다르게 둔다
        tag.position.y = -d * (tag === dims[0].tag ? 0.8 : 0.25);
      }
    },
    labels: [
      // 보호물의 이름은 깊이 이름표에 실어 깊이가 바뀌거나 돌려도 흩어지지 않게 한다
      { text: text('직매 트로프'), at: dims[0].tag, off: [-4, 0], facing: [-0.8, 0, 0.6] },
      { text: text('관로'), at: dims[1].tag, off: [-4, 0], facing: [-0.8, 0, 0.6] },
      { text: '암거', at: [X[2], -2.25, front], off: [0, 8], facing: AHEAD },
      { text: (_t, p) => (p.heavy ? '중량물' : '압력 우려 없음'), at: [-0.9, 0.75, -0.3], off: [0, -12] },
      { text: '케이블', at: [X[2] + 0.45, -0.95, front], off: [30, -10], facing: AHEAD },
    ],
  };
}

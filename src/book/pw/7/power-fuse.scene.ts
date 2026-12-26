import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { WIDE_HEAT, fuseStage } from './fuse.math';
import { makeArc } from './parts/arc';

export interface FuseParams { kind: 'fuse' }
/** 한 바퀴의 초 */
const PERIOD = 10;
/** 좁은 목의 자리 */
const NECKS = [-0.85, 0, 0.85];
const ROWS = [0.3, -0.3];

/** 한류형 전력퓨즈를 앞에서 반 갈라 본 모습: 사기 통, 단자 캡, 좁은 목이 있는 은 소자, 둘레를 채운 규사 */
export default function powerFuse(k: Kit): Scene3D<FuseParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = k.mat(P.steel, { metal: 0.55, rough: 0.4 });
  const tube = (r: number, len: number, m: THREE.Material, x = 0, open = true) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 40, 1, open, open ? Math.PI / 2 : 0, open ? Math.PI : Math.PI * 2).rotateZ(Math.PI / 2), m);
    c.position.x = x;
    g.add(c);
    return c;
  };
  tube(0.85, 3.2, k.mat(P.alu, { side: THREE.DoubleSide, rough: 0.8, opacity: 0.85 }));
  // 단자 캡도 앞쪽 반을 잘라, 축 방향에서 보아도 속의 규사와 소자가 보이게 한다
  const cap = k.mat(P.steel, { metal: 0.55, rough: 0.4, side: THREE.DoubleSide });
  for (const x of [-1.85, 1.85]) {
    tube(0.92, 0.55, cap, x);
    const end = Math.sign(x);
    g.add(box(0.5, 0.2, 0.55, steel, [x * 1.27, 0, 0]), box(0.08, 0.78, 0.1, steel, [end * 1.62, 0, 0.12], 0), box(0.5, 0.1, 0.1, steel, [end * 1.86, 0, 0.12], 0));
  }
  g.add(grid(k, 8, 8, -1.3));

  // 규사: 통의 뒤쪽 반을 채운 모래알. 자리는 번호로만 정한다
  const sand = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), k.mat('#c2a26c', { rough: 0.95, metal: 0 }), 560);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 560; i++) {
    const x = -1.52 + 3.04 * ((i * 0.7548776662) % 1);
    const r = 0.77 * Math.sqrt((i * 0.5698402909) % 1);
    const a = Math.PI * ((i * 0.6180339887) % 1);
    sand.setMatrixAt(i, m.makeTranslation(x, r * Math.cos(a), -r * Math.sin(a)));
  }
  g.add(sand);

  // 은 소자: 넓은 띠와 좁은 목
  const silver = k.mat('#e8edf5', { metal: 0.65, rough: 0.25, glow: 0.15 }).clone();
  // 목은 물감을 따로 써서 넓은 띠보다 먼저, 훨씬 붉게 달아오른다
  const thin = silver.clone();
  const hot = silver.color.clone();
  const red = new THREE.Color('#c2410c');
  const Z = 0.12;
  const necks: THREE.Mesh[] = [];
  const edges = [-1.6, ...NECKS.flatMap((x) => [x - 0.14, x + 0.14]), 1.6];
  for (const y of ROWS) {
    for (let i = 0; i < edges.length; i += 2) g.add(box(edges[i + 1] - edges[i], 0.18, 0.04, silver, [(edges[i] + edges[i + 1]) / 2, y, Z], 0));
    for (const x of NECKS) {
      const neck = box(0.28, 0.045, 0.04, silver, [x, y, Z], 0);
      neck.material = thin;
      necks.push(neck);
      g.add(neck);
    }
  }
  // 녹은 자리에 규사가 녹아 붙은 유리 덩어리
  const glass = k.mat('#7d6a4a', { rough: 0.2, opacity: 0.8 });
  const lumps = ROWS.flatMap((y) => NECKS.map((x) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), glass);
    l.position.set(x, y, Z - 0.1);
    l.scale.set(1, 0.6, 0.55);
    g.add(l);
    return l;
  }));
  const arcs = ROWS.flatMap((y) => NECKS.map((x) => {
    const a = makeArc(k, 0.055, 6);
    g.add(a.mesh);
    return { a, x, y };
  }));
  const bead = k.mat(P.accent, { glow: 0.5, rough: 0.3, metal: 0 });
  const beads = ROWS.map((y) => new Beads([V(-2.6, 0, Z + 0.18), V(-1.6, 0, Z + 0.05), V(-1.6, y, Z + 0.05), V(1.6, y, Z + 0.05), V(1.6, 0, Z + 0.05), V(2.6, 0, Z + 0.18)], bead, { n: 16, r: 0.06 }));
  g.add(...beads);
  // 동작 표시 핀: 끊어지면 튀어나온다
  const pin = struts([[V(0, 0, 0), V(0.34, 0, 0)]], 0.09, k.mat(P.north, { rough: 0.4 }), 12);
  pin.position.set(1.82, 0.55, -0.1);
  g.add(pin);

  return {
    view: { az: 14, el: 16, dist: 9.6, target: [0, -0.05, 0] },
    object: g,
    update(t) {
      const phase = (((t / PERIOD) % 1) + 1) % 1;
      const n = fuseStage(phase);
      for (const [mat, part] of [[thin, 1], [silver, WIDE_HEAT]] as const) {
        mat.color.copy(hot).lerp(red, n.heat * part);
        mat.emissive.copy(red);
        mat.emissiveIntensity = 0.6 * n.heat * part + 0.05;
      }
      for (const neck of necks) neck.visible = !n.melted;
      for (const l of lumps) l.visible = n.melted;
      for (const { a, x, y } of arcs) {
        a.mesh.visible = n.arc;
        if (n.arc) a.set(V(x - 0.16, y, Z + 0.06), V(x + 0.16, y, Z + 0.06), t, 0.13, x * 3 + y);
      }
      for (const b of beads) { b.visible = n.flows; b.move(t * (n.stage === 'normal' ? 0.12 : 0.4)); }
      pin.position.x = n.stage === 'open' ? 2.12 : 1.82;
    },
    labels: [
      { text: '자기(사기) 통', at: [-0.9, 0.85, 0], off: [0, -14] },
      { text: '단자 캡', at: [-1.85, -0.9, 0], off: [0, 18] },
      { text: (t) => { const n = fuseStage((((t / PERIOD) % 1) + 1) % 1); return n.arc ? '아크' : n.melted ? '녹아 붙은 규사' : '은 소자의 좁은 목'; }, at: [0, 0.3, Z], off: [6, -30], facing: [0, 0, 1] },
      { text: '규사(모래)', at: [0.75, -0.72, -0.35], off: [0, 26], facing: [0.28, 0, 0.96] },
      { text: '동작 표시 핀', at: [2.2, 0.55, -0.1], off: [-6, -22] },
    ],
  };
}

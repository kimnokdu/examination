import { THREE, V, type Kit } from '../../../stage/kit';
import { box, heads } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';

export interface DeviceParams { device: 'diode' | 'thyristor' | 'bjt' | 'mosfet' | 'igbt' }
type Id = DeviceParams['device'];

/** 앞면(+z)이 단면이다. 모든 조각은 [x 왼쪽, x 오른쪽, y 아래, y 위] */
type Rect = [number, number, number, number];
interface Piece { kind: 'p' | 'n' | 'metal' | 'oxide'; r: Rect; name?: string; at?: [number, number] }
interface Lead { name: string; at: [number, number]; off?: [number, number] }
const DEPTH = 1.6;

const mosStack = (bottom: 'n' | 'p'): Piece[] => [
  { kind: 'metal', r: [-1.6, 1.6, -1.55, -1.35] },
  { kind: bottom, r: [-1.6, 1.6, -1.35, -0.85], name: bottom === 'n' ? 'n+' : 'p+' },
  { kind: 'n', r: [-1.6, 1.6, -0.85, 0.1], name: 'n−' },
  // 윗부분: 가운데는 n−, 양옆은 p, 그 속에 n+
  { kind: 'n', r: [-0.45, 0.45, 0.1, 0.8] },
  ...[-1, 1].flatMap((s): Piece[] => {
    const x = (a: number, b: number, lo: number, hi: number): Rect => (s > 0 ? [a, b, lo, hi] : [-b, -a, lo, hi]);
    return [
      { kind: 'p', r: x(0.45, 1.6, 0.1, 0.45), name: s < 0 ? 'p' : undefined },
      { kind: 'p', r: x(0.45, 0.8, 0.45, 0.8) },
      { kind: 'n', r: x(0.8, 1.25, 0.45, 0.8), name: s < 0 ? 'n+' : undefined },
      { kind: 'p', r: x(1.25, 1.6, 0.45, 0.8) },
      { kind: 'metal', r: x(1.0, 1.6, 0.8, 1.05) },
    ];
  }),
  { kind: 'oxide', r: [-0.9, 0.9, 0.8, 0.92] },
  { kind: 'metal', r: [-0.75, 0.75, 0.92, 1.15] },
];

const DEVICES: Record<Id, { pieces: Piece[]; leads: Lead[]; paths: [number, number][][] }> = {
  diode: {
    pieces: [
      { kind: 'metal', r: [-1.4, 1.4, -1.25, -1] },
      { kind: 'p', r: [-1.4, 1.4, -1, 0], name: 'p' },
      { kind: 'n', r: [-1.4, 1.4, 0, 1], name: 'n' },
      { kind: 'metal', r: [-1.4, 1.4, 1, 1.25] },
    ],
    leads: [{ name: 'A(애노드)', at: [0, -1.55] }, { name: 'K(캐소드)', at: [0, 1.55] }],
    paths: [[[0.7, -1.25], [0.7, 1.25]]],
  },
  thyristor: {
    pieces: [
      { kind: 'metal', r: [-1.5, 1.5, -1.55, -1.3] },
      { kind: 'p', r: [-1.5, 1.5, -1.3, -0.65], name: 'p' },
      { kind: 'n', r: [-1.5, 1.5, -0.65, 0.15], name: 'n' },
      { kind: 'p', r: [-1.5, 1.5, 0.15, 0.7], name: 'p' },
      { kind: 'n', r: [-1.5, 0.3, 0.7, 1.2], name: 'n' },
      { kind: 'metal', r: [-1.5, 0.3, 1.2, 1.45] },
      { kind: 'metal', r: [0.8, 1.5, 0.7, 0.92] },
    ],
    leads: [{ name: 'A(애노드)', at: [0, -1.85] }, { name: 'K(캐소드)', at: [-0.7, 1.72] }, { name: 'G(게이트)', at: [1.2, 1.25] }],
    paths: [[[-0.6, -1.55], [-0.6, 1.45]]],
  },
  bjt: {
    pieces: [
      { kind: 'metal', r: [-1.5, 1.5, -1.55, -1.3] },
      { kind: 'n', r: [-1.5, 1.5, -1.3, -0.8], name: 'n+' },
      { kind: 'n', r: [-1.5, 1.5, -0.8, 0.15], name: 'n−' },
      { kind: 'p', r: [-1.5, 1.5, 0.15, 0.7], name: 'p' },
      { kind: 'n', r: [-1.5, 0.3, 0.7, 1.2], name: 'n+' },
      { kind: 'metal', r: [-1.5, 0.3, 1.2, 1.45] },
      { kind: 'metal', r: [0.8, 1.5, 0.7, 0.92] },
    ],
    leads: [{ name: 'C(컬렉터)', at: [0, -1.85] }, { name: 'E(이미터)', at: [-0.7, 1.72] }, { name: 'B(베이스)', at: [1.2, 1.25] }],
    paths: [[[-0.6, -1.55], [-0.6, 1.45]]],
  },
  mosfet: {
    pieces: mosStack('n'),
    leads: [{ name: 'D(드레인)', at: [0, -1.85] }, { name: 'S(소스)', at: [-1.35, 1.38] }, { name: 'G(게이트)', at: [0, 1.45] }, { name: '산화막', at: [0.45, 0.86], off: [56, -30] }],
    paths: [-1, 1].map((s): [number, number][] => [[0.15 * s, -1.35], [0.2 * s, 0.35], [0.35 * s, 0.72], [1.05 * s, 0.72], [1.2 * s, 0.8]]),
  },
  igbt: {
    pieces: mosStack('p'),
    leads: [{ name: 'C(컬렉터)', at: [0, -1.85] }, { name: 'E(이미터)', at: [-1.35, 1.38] }, { name: 'G(게이트)', at: [0, 1.45] }, { name: '산화막', at: [0.45, 0.86], off: [56, -30] }],
    paths: [-1, 1].map((s): [number, number][] => [[0.15 * s, -1.35], [0.2 * s, 0.35], [0.35 * s, 0.72], [1.05 * s, 0.72], [1.2 * s, 0.8]]),
  },
};

/** 다이오드, 사이리스터, 파워트랜지스터, MOSFET, IGBT 의 층 구조. 화면의 --flow 는 밝은 화면의 --accent 와 같은 색이다. 전류는 언제나 아래 단자에서 위로 */
export default function deviceLayers(k: Kit): Scene3D<DeviceParams> {
  const { P } = k;
  const g = new THREE.Group();
  const mats = {
    p: k.mat(P.a, { rough: 0.6 }), n: k.mat(P.c, { rough: 0.6 }),
    metal: k.mat(P.alu, { metal: 0.6, rough: 0.35 }), oxide: k.mat(P.paint, { opacity: 0.45 }),
  };
  const current = k.mat(P.accent, { glow: 0.5 });
  const groups = {} as Record<Id, THREE.Group>;
  const labels: Label<DeviceParams>[] = [];
  const front = DEPTH / 2 + 0.02;
  for (const id of Object.keys(DEVICES) as Id[]) {
    const d = DEVICES[id];
    const grp = new THREE.Group();
    const show = (p: DeviceParams) => p.device === id;
    for (const { kind, r: [x0, x1, y0, y1], name } of d.pieces) {
      grp.add(box(x1 - x0 - 0.015, y1 - y0 - 0.015, DEPTH, mats[kind], [(x0 + x1) / 2, (y0 + y1) / 2, 0], 0));
      if (name) labels.push({ text: name, at: [x0 + 0.22, (y0 + y1) / 2, front], show, facing: [0, 0, 1] });
    }
    for (const l of d.leads) labels.push({ text: l.name, at: [l.at[0], l.at[1], front], show, off: l.off, color: '--text' });
    for (const path of d.paths) {
      const pts = path.map(([x, y]) => V(x, y, front + 0.06));
      for (let i = 1; i < pts.length; i++) {
        const dir = pts[i].clone().sub(pts[i - 1]);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, dir.length(), 10), current);
        rod.position.copy(pts[i - 1]).addScaledVector(dir, 0.5);
        rod.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize());
        grp.add(rod);
      }
      const longest = pts.slice(1).map((p, i) => [pts[i], p]).sort((a, b) => b[0].distanceTo(b[1]) - a[0].distanceTo(a[1]))[0];
      grp.add(heads([longest[0], longest[1]], current, [0.62], 0.3));
    }
    groups[id] = grp;
    g.add(grp);
  }
  return {
    view: { az: 24, el: 16, dist: 9.5 },
    object: g,
    labels,
    update(_t, p) { for (const id of Object.keys(groups) as Id[]) groups[id].visible = id === p.device; },
  };
}

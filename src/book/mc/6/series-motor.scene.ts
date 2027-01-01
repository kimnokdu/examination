import { arcPoints, extrude, ringShape, rod, slottedDisc, slottedRing, THREE, V, type Kit } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import { CARBON } from '../1/dc-emf.math';
import type { Label, Scene3D } from '../../../stage/types';

export type SeriesPart = 'stator' | 'field' | 'comp' | 'core' | 'winding' | 'commutator' | 'brush';
export interface SeriesMotorParams { apart: number; pick: SeriesPart | null }
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const L = 1.7;
const SLOTS = 24;
const CZ = L / 2 + 1.0;
const CR = 0.5;
/** 극편의 반쪽 각과 보상권선이 든 홈의 각(극의 가운데에서) */
const HALF = 60 * RAD;
const COMP = [7.5, 22.5, 37.5, 52.5];

/** 2극 단상 직권 정류자 전동기. 축은 z, 앞(+z)이 정류자 쪽. 자극은 왼쪽과 오른쪽, 브러시는 위와 아래 */
export default function seriesMotor(k: Kit): Scene3D<SeriesMotorParams> {
  const { P } = k;
  const g = new THREE.Group();
  const still = new THREE.Group();
  const rotor = new THREE.Group();
  const spin = new THREE.Group();
  const brushes = new THREE.Group();
  rotor.add(spin); g.add(still, rotor, brushes);
  type Skin = THREE.Material | THREE.Material[];
  const skins: { mesh: THREE.Mesh; id: SeriesPart; own: Skin; dim: Skin }[] = [];
  const faded = new Map<THREE.Material, THREE.Material>();
  const fade = (m: THREE.Material) => {
    let f = faded.get(m);
    if (!f) { f = m.clone(); f.transparent = true; f.opacity = 0.13; f.depthWrite = false; faded.set(m, f); }
    return f;
  };
  const put = (id: SeriesPart, m: THREE.Mesh, into: THREE.Object3D) => { const own = m.material as Skin; skins.push({ mesh: m, id, own, dim: Array.isArray(own) ? own.map(fade) : fade(own) }); into.add(m); };

  const sheet = [k.mat(P.steel, { metal: 0.4, rough: 0.55 }), k.laminated(P.steel, 20)];
  const copper = k.mat(P.copper, { metal: 0.4, rough: 0.4 });
  const extra = k.mat(P.accent, { metal: 0.2, rough: 0.45, glow: 0.15 });
  // 계철과 자극을 모두 얇은 철판으로 쌓는다
  put('stator', new THREE.Mesh(extrude(ringShape(1.94, 2.16), L), sheet), still);
  for (const a of [0, Math.PI]) {
    const arm = new THREE.Group(); arm.rotation.z = a; still.add(arm);
    put('stator', new THREE.Mesh(extrude(slottedRing({ rIn: 1.12, rOut: 1.4, rSlot: 1.27, n: SLOTS, width: 0.11, first: 7.5 * RAD, from: -HALF, to: HALF }), L), sheet), arm);
    put('stator', box(0.62, 0.8, L, k.mat(P.steel, { metal: 0.4, rough: 0.55 }), [1.66, 0, 0], 0), arm);
    for (let j = 0; j < 3; j++) {
      const [x, h, z] = [1.52 + j * 0.13, 0.48, L / 2 + 0.08];
      put('field', k.tube([V(x, h, -z + 0.1), V(x, h, z - 0.1), V(x, h - 0.1, z), V(x, -h + 0.1, z), V(x, -h, z - 0.1), V(x, -h, -z + 0.1), V(x, -h + 0.1, -z), V(x, h - 0.1, -z)], 0.06, copper, true, 60), arm);
    }
  }
  // 보상권선: 오른쪽 극편의 홈과 왼쪽 극편의 마주 보는 홈을 잇는 납작한 코일. 코일의 축은 위아래(브러시 축)다
  COMP.forEach((d, i) => {
    for (const s of [1, -1]) {
      const r = 1.2;
      const z = L / 2 + 0.1 + 0.09 * (3 - i);
      const over = arcPoints(r, s * d * RAD, s * (180 - d) * RAD, 0.16).map((q) => V(q.x, q.y, z));
      const a = V(r * Math.cos(d * RAD), s * r * Math.sin(d * RAD), 0);
      const pts = [...over, V(-a.x, a.y, L / 2), V(-a.x, a.y, -L / 2), ...over.map((q) => V(q.x, q.y, -z)).reverse(), V(a.x, a.y, -L / 2), V(a.x, a.y, L / 2)];
      put('comp', k.tube(pts, 0.04, extra, true, 110), still);
    }
  });

  put('core', new THREE.Mesh(extrude(slottedDisc({ r: 1.06, rSlot: 0.84, n: SLOTS, width: 0.12, rHole: 0.2 }), L), [k.mat(P.iron, { metal: 0.4, rough: 0.6 }), k.laminated(P.iron, 22)]), spin);
  const at = (s: number, r: number, z: number) => { const a = (s * TAU) / SLOTS; return V(Math.cos(a) * r, Math.sin(a) * r, z); };
  // 2극이므로 코일의 두 변은 반 바퀴(12홈) 떨어진다. 코일 끝은 둘레를 따라 돌아간다
  for (let s = 0; s < SLOTS; s++) {
    const e = L / 2;
    const end = (z: number, r: number) => [1, 2, 3, 4, 5].map((j) => at(s + j, r, z * (e + 0.1 + 0.03 * j)));
    put('winding', k.tube([...end(-1, 0.94).reverse(), at(s, 0.98, -e), at(s, 0.98, e), ...end(1, 0.94), at(s + 6, CR - 0.02, CZ - 0.34)], 0.034, copper, false, 50), spin);
  }
  const bar = k.mat(P.copper, { metal: 0.85, rough: 0.22 });
  for (let i = 0; i < SLOTS; i++) { const a = (i * TAU) / SLOTS; const m = new THREE.Mesh(extrude(ringShape(CR - 0.16, CR, a - TAU / 48 + 0.018, a + TAU / 48 - 0.018), 0.75), bar); m.position.z = CZ; put('commutator', m, spin); }
  const mica = new THREE.Mesh(extrude(ringShape(0.2, CR - 0.02), 0.72), k.mat(P.text, { rough: 0.9 })); mica.position.z = CZ; put('commutator', mica, spin);
  const shaft = k.mesh(rod(0.2, L + 3.6, 40), k.mat(P.steel, { metal: 0.9, rough: 0.25 })); shaft.position.z = 0.2; put('core', shaft, spin);
  for (const a of [90, 270]) {
    const arm = new THREE.Group(); arm.rotation.z = a * RAD; arm.position.z = CZ; brushes.add(arm);
    put('brush', box(0.32, 0.2, 0.42, k.mat(CARBON, { rough: 0.9 }), [CR + 0.17, 0, 0], 0.01), arm);
    put('brush', box(0.24, 0.3, 0.52, bar, [CR + 0.36, 0, 0], 0.02), arm);
  }

  const spot = (into: THREE.Object3D, x: number, y: number, z: number) => { const o = new THREE.Object3D(); o.position.set(x, y, z); into.add(o); return o; };
  const free = (p: SeriesMotorParams) => p.apart > 0.6 && !p.pick;
  const labels: Label<SeriesMotorParams>[] = [
    { text: '고정자', at: [0, 2.16, 0], off: [0, -12], show: free },
    { text: '전기자', at: spot(rotor, 0, 1.1, 0), off: [0, -14], show: free },
    { text: '정류자와 브러시', at: spot(brushes, 0, -0.95, CZ), off: [0, 14], show: free },
  ];
  return {
    view: { az: 30, el: 16, dist: 12.2, target: [0, 0, 0.5] },
    object: g,
    labels,
    update(t, p) {
      rotor.position.z = 3.3 * p.apart;
      brushes.position.z = 3.3 * p.apart;
      spin.rotation.z = t * 0.7;
      for (const s of skins) s.mesh.material = p.pick && p.pick !== s.id ? s.dim : s.own;
    },
  };
}

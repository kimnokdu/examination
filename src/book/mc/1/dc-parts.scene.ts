import { extrude, ringShape, rod, slottedDisc, THREE, V, type Kit } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import { CARBON } from './dc-emf.math';
import type { Label, Scene3D } from '../../../stage/types';

export type DcPart = 'yoke' | 'pole' | 'field' | 'core' | 'winding' | 'commutator' | 'brush';
export interface DcPartsParams { apart: number; pick: DcPart | null }
const TAU = Math.PI * 2;
const L = 1.7;
const SLOTS = 24;
/** 극의 가운데 각. 시계 반대 방향으로 S N S N */
const POLES = [45, 135, 225, 315].map((d) => (d * Math.PI) / 180);
const CZ = L / 2 + 1.0;
const CR = 0.5;

/** 4극 직류기. 축은 z, 앞(+z)이 정류자 쪽 */
export default function dcParts(k: Kit): Scene3D<DcPartsParams> {
  const { P } = k;
  const g = new THREE.Group();
  const still = new THREE.Group();
  const rotor = new THREE.Group();
  const spin = new THREE.Group();
  const brushes = new THREE.Group();
  rotor.add(spin); g.add(still, rotor, brushes);
  const skins: { mesh: THREE.Mesh; id: DcPart; own: THREE.Material | THREE.Material[]; dim: THREE.Material | THREE.Material[] }[] = [];
  const faded = new Map<THREE.Material, THREE.Material>();
  const fade = (m: THREE.Material) => {
    let f = faded.get(m);
    if (!f) { f = m.clone(); f.transparent = true; f.opacity = 0.13; f.depthWrite = false; faded.set(m, f); }
    return f;
  };
  const put = <T extends THREE.Mesh>(id: DcPart, m: T, into: THREE.Object3D) => { const own = m.material as THREE.Material | THREE.Material[]; skins.push({ mesh: m, id, own, dim: Array.isArray(own) ? own.map(fade) : fade(own) }); into.add(m); return m; };

  const paint = k.mat(P.paint, { metal: 0.35, rough: 0.45 });
  put('yoke', new THREE.Mesh(extrude(ringShape(1.92, 2.14), L + 0.5), paint), still);
  for (const x of [-1.25, 1.25]) put('yoke', box(0.75, 0.2, L + 0.3, paint, [x, -2.1, 0]), still);

  const copper = k.mat(P.copper, { metal: 0.4, rough: 0.4 });
  POLES.forEach((a, i) => {
    const arm = new THREE.Group();
    arm.rotation.z = a; still.add(arm);
    const m = k.mat(i % 2 ? P.north : P.south, { metal: 0.2, rough: 0.5 });
    // 자극 철심과, 전기자 쪽으로 넓어진 극편
    put('pole', box(0.72, 0.62, L - 0.1, m, [1.58, 0, 0], 0.02), arm);
    put('pole', new THREE.Mesh(extrude(ringShape(1.12, 1.27, -0.56, 0.56), L), m), arm);
    // 계자권선: 자극 철심을 감은 네모난 고리
    for (let j = 0; j < 4; j++) {
      const [x, h, z] = [1.38 + j * 0.13, 0.4, L / 2 + 0.06];
      put('field', k.tube([V(x, h, -z + 0.1), V(x, h, z - 0.1), V(x, h - 0.1, z), V(x, -h + 0.1, z), V(x, -h, z - 0.1), V(x, -h, -z + 0.1), V(x, -h + 0.1, -z), V(x, h - 0.1, -z)], 0.06, copper, true, 60), arm);
    }
  });

  // 전기자 철심과 권선. 코일 변은 1극 간격(6홈)만큼 떨어져 있다
  put('core', new THREE.Mesh(extrude(slottedDisc({ r: 1.06, rSlot: 0.84, n: SLOTS, width: 0.12, rHole: 0.2 }), L), [k.mat(P.iron, { metal: 0.4, rough: 0.6 }), k.laminated(P.iron, 22)]), spin);
  const at = (s: number, r: number, z: number) => { const a = (s * TAU) / SLOTS; return V(Math.cos(a) * r, Math.sin(a) * r, z); };
  for (let s = 0; s < SLOTS; s++) {
    const e = L / 2;
    const pts = [at(s + 3, 0.93, -e - 0.28), at(s + 0.6, 0.98, -e - 0.1), at(s, 0.98, -e), at(s, 0.98, e), at(s + 0.6, 0.98, e + 0.1), at(s + 3, 0.88, e + 0.3), at(s + 3, CR - 0.02, CZ - 0.34)];
    const back = [at(s + 3, 0.93, -e - 0.28), at(s + 5.4, 0.89, -e - 0.1), at(s + 6, 0.88, -e), at(s + 6, 0.88, e), at(s + 5.4, 0.88, e + 0.1), at(s + 4, 0.82, e + 0.3), at(s + 4, CR - 0.02, CZ - 0.34)];
    put('winding', k.tube(pts, 0.036, copper, false, 44), spin);
    put('winding', k.tube(back, 0.036, copper, false, 44), spin);
  }
  // 정류자: 편마다 운모로 나뉜다
  const bar = k.mat(P.copper, { metal: 0.85, rough: 0.22 });
  for (let i = 0; i < SLOTS; i++) { const a = (i * TAU) / SLOTS; const m = new THREE.Mesh(extrude(ringShape(CR - 0.16, CR, a - TAU / 48 + 0.018, a + TAU / 48 - 0.018), 0.75), bar); m.position.z = CZ; put('commutator', m, spin); }
  const mica = new THREE.Mesh(extrude(ringShape(0.2, CR - 0.02), 0.72), k.mat(P.text, { rough: 0.9 })); mica.position.z = CZ; put('commutator', mica, spin);
  const shaft = k.mesh(rod(0.2, L + 3.6, 40), k.mat(P.steel, { metal: 0.9, rough: 0.25 })); shaft.position.z = 0.2; put('core', shaft, spin);

  for (const a of POLES) {
    const arm = new THREE.Group(); arm.rotation.z = a; arm.position.z = CZ; brushes.add(arm);
    put('brush', box(0.32, 0.16, 0.42, k.mat(CARBON, { rough: 0.9 }), [CR + 0.17, 0, 0], 0.01), arm);
    put('brush', box(0.24, 0.26, 0.52, bar, [CR + 0.36, 0, 0], 0.02), arm);
  }

  const labels: Label<DcPartsParams>[] = [
    { text: '계철', at: [0, 2.14, 0], off: [0, -14], show: (p) => p.apart > 0.6 && !p.pick },
    { text: '전기자', at: (() => { const o = new THREE.Object3D(); o.position.set(0, 1.12, 0); rotor.add(o); return o; })(), off: [0, -16], show: (p) => p.apart > 0.6 && !p.pick },
    { text: '정류자와 브러시', at: (() => { const o = new THREE.Object3D(); o.position.set(0, -0.95, CZ); brushes.add(o); return o; })(), off: [0, 14], show: (p) => p.apart > 0.6 && !p.pick },
  ];
  return {
    view: { az: 34, el: 16, dist: 12.4, target: [0, 0, 0.5] },
    object: g,
    labels,
    update(t, p) {
      rotor.position.z = 3.1 * p.apart;
      brushes.position.z = 3.1 * p.apart;
      spin.rotation.z = t * 0.7;
      for (const s of skins) s.mesh.material = p.pick && p.pick !== s.id ? s.dim : s.own;
    },
  };
}

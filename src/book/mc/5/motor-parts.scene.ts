import { extrude, ringShape, rod, slottedDisc, slottedRing, THREE, V, type Kit } from '../../../stage/kit';
import type { Label, Scene3D } from '../../../stage/types';

export type PartId = 'frame' | 'core' | 'coil' | 'gap' | 'rotor' | 'cage' | 'shaft' | 'shield' | 'fan' | 'ring';
export interface MotorParams {
  /** 0 = 조립, 1 = 분해 */
  apart: number;
  kind: 'cage' | 'wound';
  /** 고른 부품. 나머지는 흐려진다 */
  pick: PartId | null;
}

const TAU = Math.PI * 2;
const L = 1.7;
const R = 1;
/** 사구: 앞에서 뒤까지 홈 한 칸만큼 비튼다 */
const SKEW = TAU / 28 / L;
function twist(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; const a = z * SKEW; p.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); }
  geo.computeVertexNormals();
  return geo;
}

/** 3상 유도전동기. 축은 z, 앞(+z)이 부하 쪽 */
export default function motorParts(k: Kit): Scene3D<MotorParams> {
  const { P } = k;
  const g = new THREE.Group();
  const parts: { id: PartId; obj: THREE.Object3D; z: number; kind?: 'cage' | 'wound' }[] = [];
  const add = (id: PartId, obj: THREE.Object3D, z: number, kind?: 'cage' | 'wound') => { g.add(obj); parts.push({ id, obj, z, kind }); return obj; };
  const grp = (...o: THREE.Object3D[]) => { const x = new THREE.Group(); x.add(...o); return x; };

  // 외함: 앞쪽 위를 잘라 안이 보인다
  const [cut0, cut1] = [Math.PI * 0.62, Math.PI * 2.05];
  const paint = k.mat(P.paint, { metal: 0.35, rough: 0.45 });
  const shell = new THREE.Mesh(extrude(ringShape(1.5, 1.6, cut0, cut1), L + 1.06), paint);
  const frame = grp(shell);
  for (let i = 0; i < 40; i++) {
    const a = (i * TAU) / 40;
    const inCut = ((a - cut0 + TAU) % TAU) < cut1 - cut0 - 0.03;
    if (!inCut || Math.abs(a - Math.PI * 1.5) < 0.5) continue;
    const fin = k.mesh(new THREE.BoxGeometry(0.16, 0.035, L + 0.86), paint);
    fin.position.set(Math.cos(a) * 1.67, Math.sin(a) * 1.67, 0); fin.rotation.z = a;
    frame.add(fin);
  }
  for (const x of [-0.95, 0.95]) { const foot = k.mesh(new THREE.BoxGeometry(0.62, 0.16, L + 0.3), paint); foot.position.set(x, -1.68, 0); frame.add(foot); }
  const box = k.mesh(new THREE.BoxGeometry(0.62, 0.62, 0.8), paint); box.position.set(-1.78, 0.35, 0.1); box.rotation.z = 0.2; frame.add(box);
  add('frame', frame, 0);

  // 고정자 철심(24홈)
  const SLOTS = 24;
  const steel = k.mat(P.steel, { metal: 0.45, rough: 0.55 });
  const core = new THREE.Mesh(extrude(slottedRing({ rIn: R + 0.02, rOut: 1.5, rSlot: 1.27, n: SLOTS, width: 0.12, first: 0, from: cut0 + 0.012, to: cut1 - 0.012 }), L), [steel, k.laminated(P.steel, 22)]);
  add('core', grp(core), 0);

  // 고정자 3상 권선: 2극 24홈, 한 상에 코일 4개. 끝부분은 상마다 조금씩 다른 높이로 지나간다
  const coil = new THREE.Group();
  const colors = [P.a, P.c, P.b];
  const slotAt = (s: number, r: number, z: number) => { const a = (s * TAU) / SLOTS; return V(Math.cos(a) * r, Math.sin(a) * r, z); };
  for (let ph = 0; ph < 3; ph++) {
    const m = k.mat(colors[ph], { rough: 0.38, metal: 0.25 });
    for (const pole of [0, 12]) for (let q = 0; q < 2; q++) {
      const [s0, s1] = [ph * 4 + pole + 1 - q + 1, ph * 4 + pole + 10 + q + 1];
      const zEnd = L / 2 + 0.16 + 0.07 * q + ph * 0.05;
      const rEnd = 1.15 + 0.1 * ph;
      const pts: THREE.Vector3[] = [slotAt(s0, 1.15, -L / 2), slotAt(s0, 1.15, 0), slotAt(s0, 1.15, L / 2)];
      for (let i = 1; i < 8; i++) pts.push(slotAt(s0 + ((s1 - s0) * i) / 8, rEnd + 0.02, zEnd + 0.1 * Math.sin((Math.PI * i) / 8)));
      pts.push(slotAt(s1, 1.15, L / 2), slotAt(s1, 1.15, 0), slotAt(s1, 1.15, -L / 2));
      for (let i = 7; i > 0; i--) pts.push(slotAt(s0 + ((s1 - s0) * i) / 8, rEnd + 0.02, -zEnd - 0.1 * Math.sin((Math.PI * i) / 8)));
      coil.add(k.tube(pts, 0.05, m, true, 220));
    }
  }
  add('coil', coil, 0);

  // 회전자 철심과 축
  const RR = R - 0.05;
  const iron = k.mat(P.iron, { metal: 0.4, rough: 0.6 });
  const rshape = slottedDisc({ r: RR, rSlot: RR - 0.17, n: 28, width: 0.09, rHole: 0.24 });
  const rskin = [iron, k.laminated(P.iron, 22)];
  const rcore = new THREE.Mesh(twist(extrude(rshape, L, 14)), rskin);
  const rcoreW = new THREE.Mesh(extrude(rshape, L), rskin);
  const alu = k.mat(P.alu, { metal: 0.65, rough: 0.3 });
  const cage = new THREE.Group();
  for (let i = 0; i < 28; i++) {
    const a0 = (i * TAU) / 28;
    const pts = Array.from({ length: 7 }, (_, j) => { const u = j / 6; const a = a0 + (u - 0.5) * (L + 0.12) * SKEW; return V(Math.cos(a) * (RR - 0.075), Math.sin(a) * (RR - 0.075), (u - 0.5) * (L + 0.12)); });
    cage.add(k.tube(pts, 0.05, alu, false, 12));
  }
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(extrude(ringShape(RR - 0.2, RR - 0.005), 0.13), alu); e.position.z = s * (L / 2 + 0.07); cage.add(e);
    for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; const f = k.mesh(new THREE.BoxGeometry(0.16, 0.025, 0.16), alu); f.position.set(Math.cos(a) * (RR - 0.1), Math.sin(a) * (RR - 0.1), s * (L / 2 + 0.2)); f.rotation.z = a; cage.add(f); }
  }
  add('rotor', grp(rcore), 2.5, 'cage');
  add('cage', cage, 2.5, 'cage');
  // 권선형: 3상 권선과 슬립링
  const wound = new THREE.Group();
  const wc = [P.a, P.c, P.b];
  for (let ph = 0; ph < 3; ph++) for (const pole of [0, 14]) for (let q = 0; q < 2; q++) {
    const at = (s: number, r: number, z: number) => { const a = (s * TAU) / 28; return V(Math.cos(a) * r, Math.sin(a) * r, z); };
    const s0 = ph * 4.667 + pole + 1 - q, s1 = s0 + 9 + 2 * q;
    const r0 = RR - 0.08, rE = RR - 0.16 - 0.09 * ph, zE = L / 2 + 0.12 + ph * 0.04;
    const pts: THREE.Vector3[] = [at(Math.round(s0), r0, -L / 2), at(Math.round(s0), r0, L / 2)];
    for (let i = 1; i < 6; i++) pts.push(at(s0 + ((s1 - s0) * i) / 6, rE, zE + 0.05 * q));
    pts.push(at(Math.round(s1), r0, L / 2), at(Math.round(s1), r0, -L / 2));
    for (let i = 5; i > 0; i--) pts.push(at(s0 + ((s1 - s0) * i) / 6, rE, -zE - 0.05 * q));
    wound.add(k.tube(pts, 0.045, k.mat(wc[ph], { rough: 0.38, metal: 0.25 }), true, 160));
  }
  add('rotor', grp(rcoreW), 2.5, 'wound');
  add('cage', wound, 2.5, 'wound');
  const rings = new THREE.Group();
  const brass = k.mat(P.copper, { metal: 0.85, rough: 0.25 });
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(extrude(ringShape(0.2, 0.36), 0.11), brass); r.position.z = -(L / 2 + 0.52 + i * 0.2); rings.add(r);
    const brush = k.mesh(new THREE.BoxGeometry(0.12, 0.26, 0.1), k.mat(P.text, { rough: 0.9 })); brush.position.set(0, 0.5, r.position.z); rings.add(brush);
  }
  add('ring', rings, 2.5, 'wound');

  const sh = k.mat(P.steel, { metal: 0.9, rough: 0.22 });
  const shaft = grp(k.mesh(rod(0.235, L + 2.1, 48), sh));
  const nose = k.mesh(rod(0.17, 0.75, 40), sh); nose.position.z = L / 2 + 1.4; shaft.add(nose);
  const keyway = k.mesh(new THREE.BoxGeometry(0.075, 0.07, 0.5), k.mat(P.text, { rough: 0.8 })); keyway.position.set(0, 0.165, L / 2 + 1.48); shaft.add(keyway);
  add('shaft', shaft, 2.5);

  // 축받이판과 베어링
  const shieldAt = (s: 1 | -1) => {
    const o = new THREE.Group();
    const plate = new THREE.Mesh(extrude(ringShape(0.42, 1.6), 0.1), paint);
    const lip = new THREE.Mesh(extrude(ringShape(1.36, 1.49), 0.16), paint); lip.position.z = -s * 0.1;
    const hub = new THREE.Mesh(extrude(ringShape(0.42, 0.56), 0.26), paint);
    o.add(plate, lip, hub);
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; const rib = k.mesh(new THREE.BoxGeometry(0.8, 0.07, 0.16), paint); rib.position.set(Math.cos(a) * 0.98, Math.sin(a) * 0.98, s * 0.05); rib.rotation.z = a; o.add(rib); }
    const race = k.mat(P.steel, { metal: 0.9, rough: 0.2 });
    o.add(new THREE.Mesh(extrude(ringShape(0.36, 0.42), 0.18), race), new THREE.Mesh(extrude(ringShape(0.24, 0.29), 0.18), race));
    for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9; const b = k.mesh(new THREE.SphereGeometry(0.045, 16, 12), race); b.position.set(Math.cos(a) * 0.325, Math.sin(a) * 0.325, s * 0.03); o.add(b); }
    o.position.z = s * (L / 2 + 0.58);
    return grp(o);
  };
  add('shield', shieldAt(1), 4.7);
  add('shield', shieldAt(-1), -1.2);

  const fan = new THREE.Group();
  const fanM = k.mat(P.muted, { rough: 0.7 });
  fan.add(new THREE.Mesh(extrude(ringShape(0.2, 0.36), 0.22), fanM));
  for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9; const f = k.mesh(new THREE.BoxGeometry(0.85, 0.03, 0.26), fanM); f.position.set(Math.cos(a) * 0.76, Math.sin(a) * 0.76, 0); f.rotation.set(0, 0, a); f.rotateX(0.5); fan.add(f); }
  fan.position.z = -(L / 2 + 1.0);
  add('fan', grp(fan), -2.0);

  // 고르지 않은 부품을 흐리게 할 때 쓰는 물감
  const faded = new Map<THREE.Material, THREE.Material>();
  const fade = (m: THREE.Material) => {
    let f = faded.get(m);
    if (!f) { f = m.clone(); f.transparent = true; f.opacity = 0.12; f.depthWrite = false; faded.set(m, f); }
    return f;
  };
  const skins: { mesh: THREE.Mesh; id: PartId; own: THREE.Material | THREE.Material[]; dim: THREE.Material | THREE.Material[] }[] = [];
  for (const p of parts) p.obj.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const own = o.material as THREE.Material | THREE.Material[];
    skins.push({ mesh: o, id: p.id, own, dim: Array.isArray(own) ? own.map(fade) : fade(own) });
  });
  // 공극: 고정자와 회전자 사이의 틈을 색으로 보인다
  const air = new THREE.Mesh(extrude(ringShape(RR + 0.004, R + 0.016), L + 0.01), k.mat(P.accent, { rough: 0.5, glow: 0.7, opacity: 0.85 }));
  g.add(air);

  const anchor = (x: number, y: number, z: number, parent: THREE.Object3D) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  const partOf = (id: PartId, kind?: 'cage' | 'wound') => parts.find((p) => p.id === id && (!kind || p.kind === kind))!.obj;
  const labels: Label<MotorParams>[] = [
    { text: '고정자 권선', at: anchor(0, 1.22, L / 2 + 0.2, partOf('coil')), show: (p) => p.apart > 0.6 && !p.pick },
    { text: '농형 회전자', at: anchor(0, 1.2, 0, partOf('rotor', 'cage')), show: (p) => p.apart > 0.6 && !p.pick && p.kind === 'cage' },
    { text: '권선형 회전자', at: anchor(0, 1.2, 0.4, partOf('rotor', 'wound')), off: [0, -6], show: (p) => p.apart > 0.6 && !p.pick && p.kind === 'wound' },
    { text: '슬립링과 브러시', at: anchor(0, -0.36, -(L / 2 + 0.72), partOf('ring')), off: [0, 30], show: (p) => p.apart > 0.6 && !p.pick && p.kind === 'wound' },
    { text: '축받이판', at: anchor(0, 1.8, L / 2 + 0.58, parts.filter((p) => p.id === 'shield')[0].obj), show: (p) => p.apart > 0.6 && !p.pick },
    { text: '냉각팬', at: anchor(0, 1.35, -(L / 2 + 1.0), partOf('fan')), show: (p) => p.apart > 0.6 && !p.pick },
  ];

  return {
    view: { az: 38, el: 17, dist: 12.5, target: [0, 0, 0.2] },
    object: g,
    labels,
    update(t, p) {
      const spin = t * 0.9;
      // 권선형은 슬립링이 고정자 밖으로 나오게 회전자 묶음과 앞 축받이판을 더 뺀다
      const far = (q: (typeof parts)[number]) => (p.kind !== 'wound' ? q.z : ['rotor', 'cage', 'ring', 'shaft'].includes(q.id) ? 3.9 : q.id === 'shield' && q.z > 0 ? 6.1 : q.z);
      for (const q of parts) {
        q.obj.visible = !q.kind || q.kind === p.kind;
        q.obj.position.z = far(q) * p.apart;
        if (q.id === 'rotor' || q.id === 'cage' || q.id === 'shaft' || q.id === 'fan') q.obj.rotation.z = spin;
        if (q.id === 'ring') q.obj.children.forEach((c, i) => { if (i % 2 === 0) c.rotation.z = spin; });
      }
      for (const s of skins) s.mesh.material = p.pick && p.pick !== s.id ? s.dim : s.own;
      air.visible = p.pick === 'gap';
    },
  };
}

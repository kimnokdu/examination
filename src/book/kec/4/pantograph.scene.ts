import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { zigzag } from './pantograph.math';

export interface PantoParams {
  staggered: boolean;
}

/** 지지점 간격(그림 길이, 실제보다 줄였다) */
const SPAN = 2.4;
/** 편위(그림 길이, 실제보다 키웠다) */
const AMP = 0.42;
const HALF = 3.4;
const CONTACT_Y = 1.75;
const ROOF = 0.62;
const POLE_Z = -1.45;

export default function pantograph(k: Kit): Scene3D<PantoParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = k.mat(P.steel, { metal: 0.6, rough: 0.4 });
  const iron = k.mat(P.iron, { rough: 0.7 });
  const copper = k.mat(P.copper, { metal: 0.7, rough: 0.35 });
  const accent = k.mat(P.accent, { glow: 0.3 });
  const carbon = k.mat('#3a3f47', { rough: 0.8 });

  // 레일 두 줄과 궤도 중심선(점선)
  for (const z of [-0.55, 0.55]) g.add(box(HALF * 2, 0.08, 0.07, steel, [0, 0.04, z], 0));
  g.add(struts(Array.from({ length: 17 }, (_, i) => [V(-HALF + i * 0.4, 0.02, 0), V(-HALF + i * 0.4 + 0.22, 0.02, 0)] as const), 0.012, k.mat(P.accent), 6));
  // 전차선 높이의 좌우 200 mm 한계선과 가운데 선
  for (const z of [-AMP, 0, AMP]) {
    g.add(struts(Array.from({ length: 17 }, (_, i) => [V(-HALF + i * 0.4, CONTACT_Y, z), V(-HALF + i * 0.4 + 0.14, CONTACT_Y, z)] as const), z === 0 ? 0.006 : 0.009, k.mat(z === 0 ? P.muted : P.accent, { opacity: 0.7 }), 5));
  }

  // 차량(지붕까지)
  g.add(box(2.5, 0.42, 1.25, k.mat(P.paint, { rough: 0.4 }), [0, ROOF - 0.21, 0], 0.08));
  for (const x of [-0.8, 0.8]) for (const z of [-0.55, 0.55]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 18).rotateX(Math.PI / 2), iron);
    w.position.set(x, 0.2, z);
    g.add(w);
  }
  // 팬터그래프: 받침, 아래팔, 윗팔, 헤드
  const knee = V(-0.55, 1.14, 0);
  const head = V(0, CONTACT_Y - 0.09, 0);
  const arms: (readonly [THREE.Vector3, THREE.Vector3])[] = [];
  for (const z of [-0.22, 0.22]) {
    const foot = V(0.2, ROOF + 0.05, z);
    const mid = knee.clone().setZ(z);
    arms.push([foot, mid], [mid, head.clone().setZ(z * 0.5)]);
  }
  arms.push([knee.clone().setZ(-0.22), knee.clone().setZ(0.22)]);
  g.add(struts(arms, 0.028, steel), box(0.5, 0.07, 0.56, iron, [0.2, ROOF + 0.035, 0], 0));
  g.add(box(0.36, 0.05, 1.7, steel, [0, CONTACT_Y - 0.08, 0], 0.01));
  // 집전판과 닳는 자리
  g.add(box(0.3, 0.05, 1.7, carbon, [0, CONTACT_Y - 0.035, 0], 0.01));
  const worn = box(0.32, 0.012, 1, k.mat(P.accent, { opacity: 0.75 }), [0, CONTACT_Y - 0.006, 0], 0);
  g.add(worn);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 14), accent);
  g.add(dot);

  // 전선: 토막을 시각마다 다시 놓는다
  const unit = new THREE.CylinderGeometry(1, 1, 1, 8);
  const rod = (r: number, m: THREE.Material) => {
    const mesh = new THREE.Mesh(unit, m);
    mesh.userData.r = r;
    g.add(mesh);
    return mesh;
  };
  const up = V(0, 1, 0);
  const place = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    const d = b.clone().sub(a);
    const len = d.length() || 1e-6;
    const r = mesh.userData.r as number;
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(up, d.divideScalar(len));
    mesh.scale.set(r, len, r);
  };
  const N = 68;
  const contactSeg = Array.from({ length: N }, () => rod(0.022, copper));
  const messengerSeg = Array.from({ length: N }, () => rod(0.016, steel));
  const droppers = Array.from({ length: 12 }, () => rod(0.009, iron));
  const poles = Array.from({ length: 4 }, () => {
    const set = new THREE.Group();
    set.add(box(0.14, 3.0, 0.14, iron, [0, 1.5, POLE_Z], 0.02));
    const beam = rod(0.028, steel);
    const pull = rod(0.022, steel);
    set.add(beam, pull);
    g.add(set);
    return { set, beam, pull };
  });

  const at = () => { const o = new THREE.Object3D(); g.add(o); return o; };
  const marks = { contact: at(), messenger: at(), dropper: at(), pole: at() };

  return {
    view: { az: 56, el: 22, dist: 10.5, target: [0, 1.4, -0.1] },
    object: g,
    update(t, p) {
      // 한 바퀴(8초)에 지지점 두 칸: 지그재그 한 주기
      const u0 = ((((t / 8) % 1) + 1) % 1) * 2;
      const z = (u: number) => (p.staggered ? AMP * zigzag(u) : 0);
      const uAt = (x: number) => x / SPAN + u0;
      // 조가선은 지지점에서 높고 가운데가 처진다
      const top = (u: number) => { const f = ((u % 1) + 1) % 1; return 2.55 - 1.4 * f * (1 - f); };
      const onContact = (x: number) => V(x, CONTACT_Y + 0.02, z(uAt(x)));
      const onMessenger = (x: number) => V(x, top(uAt(x)), z(uAt(x)));
      for (let i = 0; i < N; i++) {
        const [a, b] = [-HALF + (i * 2 * HALF) / N, -HALF + ((i + 1) * 2 * HALF) / N];
        place(contactSeg[i], onContact(a), onContact(b));
        place(messengerSeg[i], onMessenger(a), onMessenger(b));
      }
      // 드로퍼: 지지점 사이의 1/4, 2/4, 3/4 자리
      const first = Math.floor(uAt(-HALF));
      let n = 0;
      for (let s = first; n < droppers.length; s++) {
        for (const f of [0.25, 0.5, 0.75]) {
          if (n >= droppers.length) break;
          const x = (s + f - u0) * SPAN;
          const d = droppers[n++];
          d.visible = Math.abs(x) <= HALF;
          place(d, onContact(x), onMessenger(x));
        }
      }
      // 지지물: 지지점마다 전주, 위의 팔은 조가선을, 아래의 당김 팔은 전차선을 잡는다
      let shown = Math.ceil(uAt(-HALF));
      for (const pole of poles) {
        const x = (shown - u0) * SPAN;
        pole.set.visible = Math.abs(x) <= HALF;
        pole.set.position.x = x;
        place(pole.beam, V(0, 2.6, POLE_Z), V(0, 2.55, z(shown)));
        place(pole.pull, V(0, CONTACT_Y + 0.3, POLE_Z), V(0, CONTACT_Y + 0.02, z(shown)));
        shown++;
      }
      // 닿는 점과 닳는 자리
      dot.position.set(0, CONTACT_Y, z(u0));
      worn.scale.z = p.staggered ? AMP * 2 : 0.08;

      marks.contact.position.copy(onContact(-2.2));
      marks.messenger.position.copy(onMessenger(-1.5));
      const dx = (Math.floor(uAt(0.9)) + 0.5 - u0) * SPAN;
      marks.dropper.position.set(dx, (CONTACT_Y + top(uAt(dx))) / 2, z(uAt(dx)));
      const px = (Math.ceil(uAt(-1.2)) - u0) * SPAN;
      marks.pole.position.set(px, 3.05, POLE_Z);
    },
    labels: [
      { text: '조가선', at: marks.messenger, off: [-6, -14] },
      { text: '전차선', at: marks.contact, off: [-6, 14] },
      { text: '드로퍼', at: marks.dropper, off: [46, -10] },
      { text: '지지물', at: marks.pole, off: [0, -8] },
      { text: '집전판', at: [0, CONTACT_Y - 0.06, 0.85], off: [28, 10], facing: [0.5, 0, 0.87] },
      { text: '좌우 200 mm', at: [2.2, CONTACT_Y, AMP], off: [26, 16], color: '--accent', show: (p) => p.staggered },
      { text: '궤도 중심선', at: [2.0, 0.02, 0], off: [10, 24], color: '--accent' },
    ],
  };
}

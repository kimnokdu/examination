import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { TOUCH, state } from './contactor.math';
import { makeArc } from './parts/arc';

export interface ContactorParams { kind: 'mc' }
const PERIOD = 10;
/** 가동 철심이 움직이는 거리 */
const TRAVEL = 0.36;
/** 다 붙었을 때 가동 철심 가운데의 높이(밑면이 고정 철심 윗면에 닿는다) */
const SEATED = -0.36;
/** 고정 접점 윗면의 높이 */
const FIXED = 0.82;
const POLES = [-0.95, 0, 0.95];

/** 앞을 연 전자접촉기: 아래의 고정 철심과 코일, 그 위의 가동 철심과 복귀 스프링, 맨 위의 세 극 주접점 */
export default function contactor(k: Kit): Scene3D<ContactorParams> {
  const { P } = k;
  const g = new THREE.Group();
  const iron = k.mat(P.iron, { metal: 0.6, rough: 0.45 });
  const copper = k.mat(P.copper, { metal: 0.5, rough: 0.35 });
  const body = k.mat(P.steel, { rough: 0.6, opacity: 0.22, side: THREE.DoubleSide });
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.4 });
  // 밑판과 뒤의 몸체
  g.add(box(3.1, 0.14, 1.5, k.mat(P.muted, { rough: 0.8 }), [0, -1.45, 0]), box(3.1, 2.55, 0.08, body, [0, -0.1, -0.74], 0), grid(k, 8, 8, -1.55));
  // 고정 철심(E 모양)
  g.add(box(2.1, 0.28, 0.6, iron, [0, -1.24, 0], 0.01));
  for (const x of [-0.91, 0, 0.91]) g.add(box(0.28, 0.6, 0.6, iron, [x, -0.8, 0], 0.01));
  // 코일: 가운데 다리를 감는다
  const coil = k.mat(P.copper, { metal: 0.45, rough: 0.4 }).clone();
  for (let i = 0; i < 6; i++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.052, 8, 32).rotateX(Math.PI / 2), coil);
    turn.position.y = -1.04 + i * 0.095;
    g.add(turn);
  }
  // 가동 철심과 접점을 나르는 틀
  const mover = new THREE.Group();
  // 가로대의 높이는 접점이 떨어져 있는 동안 다리를 받치는 높이와 같다
  const bar = FIXED + 0.09 - (SEATED + TRAVEL * (1 - TOUCH));
  const carrier = k.mat(P.text, { rough: 0.6 });
  mover.add(box(2.1, 0.28, 0.6, iron, [0, 0, 0], 0.01), struts([[V(0, 0.1, -0.46), V(0, bar, -0.46)]], 0.07, carrier), box(2.5, 0.09, 0.1, carrier, [0, bar, -0.46], 0));
  g.add(mover);
  const armature = new THREE.Object3D();
  armature.position.set(0, 0, 0.34);
  mover.add(armature);
  // 복귀 스프링
  const springs = [-0.55, 0.55].map((x) => {
    const pts = Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * 6 * 2 * Math.PI; return V(0.09 * Math.cos(a), i / 120, 0.09 * Math.sin(a)); });
    const s = k.tube(pts, 0.022, steel, false, 240);
    s.position.set(x, -1.1, 0);
    g.add(s);
    return s;
  });
  // 주접점 세 극
  const bead = k.mat(P.accent, { glow: 0.5, rough: 0.3, metal: 0 });
  const bridges: THREE.Group[] = [];
  const beads: Beads[] = [];
  const arcs: { a: ReturnType<typeof makeArc>; x: number; z: number }[] = [];
  for (const x of POLES) {
    for (const z of [-1, 1]) {
      g.add(struts([[V(x, FIXED - 0.05, z * 0.26), V(x, FIXED - 0.05, z * 0.8)]], 0.055, copper, 10), box(0.2, 0.1, 0.2, copper, [x, FIXED - 0.04, z * 0.28], 0.01), box(0.24, 0.16, 0.22, steel, [x, FIXED - 0.05, z * 0.8]));
      const a = makeArc(k, 0.045, 6);
      g.add(a.mesh);
      arcs.push({ a, x, z: z * 0.28 });
    }
    const bridge = new THREE.Group();
    bridge.add(box(0.16, 0.08, 0.76, copper, [0, 0.07, 0], 0.01), box(0.07, 0.06, 0.46, steel, [0, 0.09, -0.23], 0), box(0.18, 0.06, 0.16, steel, [0, 0.01, 0.28], 0.01), box(0.18, 0.06, 0.16, steel, [0, 0.01, -0.28], 0.01));
    bridge.position.x = x;
    g.add(bridge);
    bridges.push(bridge);
    const flow = new Beads([V(x, FIXED + 0.02, -0.95), V(x, FIXED + 0.02, -0.28), V(x, FIXED + 0.14, -0.2), V(x, FIXED + 0.14, 0.2), V(x, FIXED + 0.02, 0.28), V(x, FIXED + 0.02, 0.95)], bead, { n: 10, r: 0.05 });
    beads.push(flow);
    g.add(flow);
  }

  const phaseOf = (t: number) => (((t / PERIOD) % 1) + 1) % 1;
  return {
    view: { az: 24, el: 18, dist: 9.4, target: [0, -0.12, 0] },
    object: g,
    update(t) {
      const n = state(phaseOf(t));
      const y = SEATED + TRAVEL * (1 - n.stroke);
      mover.position.y = y;
      // 닿은 뒤에는 접점이 멈추고 철심만 더 내려간다
      const gap = Math.max(0, TOUCH - n.stroke) * TRAVEL;
      for (const b of bridges) b.position.y = FIXED + 0.02 + gap;
      for (const s of springs) s.scale.y = y - 0.14 - -1.1;
      coil.emissive.set(P.copper);
      coil.emissiveIntensity = n.coil ? 0.55 : 0;
      for (const { a, x, z } of arcs) {
        a.mesh.visible = n.arc;
        if (n.arc) a.set(V(x, FIXED, z), V(x, FIXED + 0.04 + gap, z), t, 0.07, x + z);
      }
      for (const f of beads) { f.visible = n.flows; f.move(t * 0.3); }
    },
    labels: [
      { text: (t) => (state(phaseOf(t)).coil ? '코일(전류 있음)' : '코일(전류 없음)'), at: [0, -0.8, 0.38], off: [0, 14] },
      { text: '고정 철심', at: [0, -1.3, 0.34], off: [70, 16] },
      { text: '가동 철심', at: armature, off: [-78, -6] },
      { text: '복귀 스프링', at: [0.55, -0.72, 0], off: [56, -8], facing: [0.75, 0, 0.66] },
      { text: (t) => { const n = state(phaseOf(t)); return n.arc ? '아크' : n.touch ? '주접점(닿음)' : '주접점(떨어짐)'; }, at: [0, FIXED + 0.2, 0.2], off: [0, -32] },
    ],
  };
}

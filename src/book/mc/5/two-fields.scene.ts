import { arcPoints, extrude, rod, slottedDisc, slottedRing, THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { fieldOfWire, half, pulsating, torques, turnDir } from './single-phase.math';

export interface FieldsParams {
  /** 두 회전자계로 나눈 화살표 */
  halves: boolean;
  /** 회전자와 두 힘 */
  rotor: boolean;
  /** 회전자의 속도 ÷ 동기속도 */
  n: number;
}
export const PERIOD = 6;
const L = 1.4, FRONT = L / 2, TAU = Math.PI * 2, UNIT = 0.86, R_ROTOR = 0.92, BARS = 14;
/** 토크 1 N·m 의 힘 화살표 길이 */
const PUSH = 0.085;
/** 반대로 미는 두 화살표가 한 줄로 이어져 보이지 않게 벌린 틈의 절반 */
const GAP = 0.06;

/** 주권선 하나만 있는 단상 고정자. 권선의 축은 x, 전동기의 축은 z */
export default function twoFields(k: Kit): Scene3D<FieldsParams> {
  const { P } = k;
  const g = new THREE.Group();
  g.add(new THREE.Mesh(extrude(slottedRing({ rIn: 1, rOut: 1.66, rSlot: 1.22, n: 12, width: 0.2, first: 0 }), L), [k.mat(P.steel, { metal: 0.35, rough: 0.6 }), k.laminated(P.steel)]));

  // 주권선: 위의 세 홈에서 나온 전류가 아래의 세 홈으로 들어간다
  const coil = k.mat(P.a, { rough: 0.4, metal: 0.2 }), ink = k.mat('#ffffff', { rough: 0.8, glow: 0.6 });
  const sides: { dir: number; dot: THREE.Object3D; cross: THREE.Object3D }[] = [];
  for (const dir of [1, -1]) for (const off of [-30, 0, 30]) {
    const a = ((dir * 90 + off) * Math.PI) / 180;
    const [x, y] = [Math.cos(a) * 1.11, Math.sin(a) * 1.11];
    const body = k.mesh(rod(0.085, L + 0.34, 24), coil); body.position.set(x, y, 0);
    const dot = k.mesh(new THREE.SphereGeometry(0.036, 16, 10), ink); dot.position.set(x, y, FRONT + 0.175);
    const cross = new THREE.Group(); cross.position.copy(dot.position);
    for (const r of [Math.PI / 4, -Math.PI / 4]) { const b = k.mesh(new THREE.BoxGeometry(0.125, 0.026, 0.012), ink); b.rotation.z = r; cross.add(b); }
    g.add(body, dot, cross);
    sides.push({ dir, dot, cross });
  }
  // 코일의 끝: 철심의 앞뒤를 돌아 위아래를 잇는다
  for (const z of [-1, 1]) for (const [a0, a1, r] of [[60, -60, 1.3], [120, 240, 1.3], [90, 270, 1.5]]) {
    const arc = arcPoints(r, (a0 * Math.PI) / 180, (a1 * Math.PI) / 180, 0.08).map((p) => V(p.x, p.y, z * (FRONT + 0.09)));
    const end = (deg: number) => V(Math.cos((deg * Math.PI) / 180) * 1.11, Math.sin((deg * Math.PI) / 180) * 1.11, z * (FRONT + 0.09));
    g.add(k.tube([end(a0), ...arc, end(a1)], 0.06, coil, false, 90));
  }

  const rotor = new THREE.Group();
  rotor.add(new THREE.Mesh(extrude(slottedDisc({ r: R_ROTOR, rSlot: R_ROTOR - 0.17, n: BARS, width: 0.11, rHole: 0.16 }), L - 0.1), [k.mat(P.iron, { metal: 0.3, rough: 0.7 }), k.laminated(P.iron)]));
  const alu = k.mat(P.alu, { metal: 0.6, rough: 0.35 });
  for (let i = 0; i < BARS; i++) { const a = (i * TAU) / BARS; const b = k.mesh(rod(0.055, L, 14), alu); b.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0); rotor.add(b); }
  rotor.add(k.mesh(rod(0.16, L + 0.9, 32), k.mat(P.steel, { metal: 0.8, rough: 0.3 })));
  const mark = k.mesh(new THREE.BoxGeometry(0.1, 0.05, 0.02), k.mat(P.text, { rough: 0.8 })); mark.position.set(0.6, 0, FRONT - 0.03); rotor.add(mark);
  g.add(rotor);

  const sum = k.arrow(P.text, 0.045, 0.2), ccw = k.arrow(P.b, 0.042, 0.17), cw = k.arrow(P.c, 0.022, 0.11);
  const orbit = k.mesh(new THREE.TorusGeometry(UNIT / 2, 0.007, 8, 72), k.mat(P.muted, { opacity: 0.7 })); 
  g.add(sum, ccw, cw, orbit);
  const pushes = [Math.PI / 2, -Math.PI / 2].map((a) => { const o = { a, f: k.arrow(P.force, 0.045, 0.17), b: k.arrow(P.force, 0.045, 0.17) }; g.add(o.f, o.b); return o; });

  return {
    view: { az: 20, el: 14, dist: 8.6 },
    object: g,
    labels: [{ text: '주권선', at: [0, 1.5, FRONT + 0.15], color: '--ph-a', off: [0, -14], facing: [0, 0, 1] }],
    update(t, p) {
      const wt = (TAU * t) / PERIOD;
      const s = pulsating(wt);
      // 회전자가 있으면 그 앞에, 없으면 빈 구멍의 가운데에 놓는다
      const z = p.rotor ? FRONT + 0.5 : 0;
      orbit.position.z = z;
      for (const q of sides) {
        // 위의 도선에 앞으로 나오는 전류가 흐를 때 가운데의 자계가 + (오른쪽)다
        const i = (s.x * q.dir) / fieldOfWire(1, { x: 0, y: 1 }).x;
        q.dot.visible = i > 0.04; q.cross.visible = i < -0.04;
        q.dot.scale.setScalar(0.4 + 0.6 * Math.abs(i)); q.cross.scale.setScalar(0.4 + 0.6 * Math.abs(i));
      }
      const put = (a: typeof sum, v: { x: number; y: number }, dz: number) => { const len = Math.hypot(v.x, v.y); a.set3([0, 0, z + dz], len > 1e-6 ? [v.x, v.y, 0] : [1, 0, 0], len * UNIT); };
      put(sum, s, 0); put(ccw, half(wt, 1), 0.05);
      // 0°와 180°에서 둘이 꼭 겹친다. 길이는 같게 두고, 가는 것을 앞에 놓아 둘 다 보이게 한다
      put(cw, half(wt, -1), 0.14);
      ccw.visible = cw.visible = orbit.visible = p.halves;
      rotor.visible = p.rotor;
      rotor.rotation.z = p.n * wt;
      const T = torques(p.n);
      for (const q of pushes) {
        const [f, b] = [turnDir(q.a, 1), turnDir(q.a, -1)];
        const at = (d: typeof f): [number, number, number] => [Math.cos(q.a) * 0.74 + d.x * GAP, Math.sin(q.a) * 0.74 + d.y * GAP, FRONT + 0.22];
        q.f.set3(at(f), [f.x, f.y, 0], T.plus * PUSH); q.b.set3(at(b), [b.x, b.y, 0], -T.minus * PUSH);
        q.f.visible = q.f.visible && p.rotor; q.b.visible = q.b.visible && p.rotor;
      }
    },
  };
}

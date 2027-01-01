import { arcPoints, extrude, ringShape, rod, slottedDisc, slottedRing, THREE, V } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { CARBON } from '../1/dc-emf.math';
import { noLoad } from './three-phase.math';

export interface SchrageParams { th: number }
const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const L = 1.5;
const [CZ, CR, CL] = [1.75, 0.56, 1.0];
/** 두 브러시 조가 놓이는 정류자 위의 두 줄 */
const ROW = [0.24, -0.24];
const SLOTS = 24;

/** 시라게 전동기(2극으로 그림). 회전자에 1차 권선과 조정권선, 고정자에 2차 권선 */
const schrage: SceneFactory<SchrageParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.4, rough: 0.4 });
  const phases = [P.a, P.b, P.c].map((c) => mat(c, { rough: 0.45, glow: 0.12 }));
  // 고정자는 앞쪽 오른편을 잘라 속이 보인다
  const [from, to] = [40 * RAD, 320 * RAD];
  root.add(new THREE.Mesh(extrude(slottedRing({ rIn: 1.22, rOut: 1.75, rSlot: 1.44, n: 24, width: 0.13, first: 7.5 * RAD, from, to }), L), [mat(P.steel, { metal: 0.4, rough: 0.55 }), kit.laminated(P.steel, 20)]));
  // 2차 권선: 상마다 축을 중심으로 한 코일 하나로 줄여 그린다
  [90, 210, 330].forEach((mid, k) => {
    [22.5, 37.5].forEach((half, i) => {
      const z = L / 2 + 0.1 + 0.09 * i;
      const over = arcPoints(1.34, (mid - half) * RAD, (mid + half) * RAD, 0.12);
      const [a, b] = [over[0], over[over.length - 1]];
      root.add(kit.tube([...over.map((q) => V(q.x, q.y, z)), V(b.x, b.y, L / 2), V(b.x, b.y, -L / 2), ...over.map((q) => V(q.x, q.y, -z)).reverse(), V(a.x, a.y, -L / 2), V(a.x, a.y, L / 2)], 0.045, phases[k], true, 90));
    });
  });

  const rotor = new THREE.Group();
  root.add(rotor);
  rotor.add(new THREE.Mesh(extrude(slottedDisc({ r: 1.1, rSlot: 0.84, n: SLOTS, width: 0.12, rHole: 0.18 }), L), [mat(P.iron, { metal: 0.35, rough: 0.6 }), kit.laminated(P.iron, 20)]));
  const at = (k: number, r: number, z: number) => V(r * Math.cos((k * TAU) / SLOTS), r * Math.sin((k * TAU) / SLOTS), z);
  const all = Array.from({ length: SLOTS }, (_, k) => k);
  // 홈의 안쪽이 1차 권선, 바깥쪽이 조정권선. 조정권선만 정류자로 이어진다
  rotor.add(struts(all.map((k) => [at(k, 0.9, -L / 2 - 0.16), at(k, 0.9, L / 2 + 0.05)] as const), 0.045, copper));
  const adjust = mat(P.accent, { rough: 0.45, glow: 0.15 });
  rotor.add(struts(all.map((k) => [at(k, 1.04, -L / 2 - 0.05), at(k, 1.04, L / 2 + 0.14)] as const), 0.04, adjust));
  rotor.add(struts(all.map((k) => [at(k, 1.04, L / 2 + 0.14), at(k, CR - 0.02, CZ - CL / 2 + 0.02)] as const), 0.022, adjust));
  const seg = mat(P.copper, { metal: 0.8, rough: 0.25 });
  for (const k of all) { const a = (k * TAU) / SLOTS; const m = new THREE.Mesh(extrude(ringShape(0.2, CR, a - 6.5 * RAD, a + 6.5 * RAD), CL), seg); m.position.z = CZ; rotor.add(m); }
  const shaft = kit.mesh(rod(0.18, 5.2, 32), mat(P.steel, { metal: 0.9, rough: 0.25 }));
  shaft.position.z = 0.1;
  rotor.add(shaft);
  // 슬립링 셋: 1차 권선의 전원을 받는다. 브러시는 서 있다
  [0, 1, 2].forEach((k) => {
    const z = -1.35 - 0.3 * k;
    const r = new THREE.Mesh(extrude(ringShape(0.18, 0.42), 0.16), seg);
    r.position.z = z; rotor.add(r);
    root.add(box(0.14, 0.22, 0.14, mat(CARBON, { rough: 0.9 }), [0, 0.54, z], 0.01), kit.tube([V(0, 0.65, z), V(0, 1.9, z)], 0.03, phases[k], false, 4));
  });

  // 상마다 브러시 두 개: 앞줄 하나, 뒷줄 하나. 2차 권선의 두 끝에 이어진다
  const unit = new THREE.CylinderGeometry(0.028, 0.028, 1, 8);
  const pairs = [90, 210, 330].flatMap((mid, k) => [1, -1].map((side, j) => {
    const arm = new THREE.Group();
    arm.add(box(0.12, 0.17, 0.3, mat(CARBON, { rough: 0.9 }), [CR + 0.07, 0, 0], 0.01), box(0.3, 0.24, 0.34, phases[k], [CR + 0.27, 0, 0], 0.02));
    arm.position.z = CZ + ROW[j];
    const lead = new THREE.Mesh(unit, phases[k]);
    root.add(arm, lead);
    return { mid, side, arm, lead, home: V(1.34 * Math.cos((mid + side * 22.5) * RAD), 1.34 * Math.sin((mid + side * 22.5) * RAD), L / 2 + 0.12), z: CZ + ROW[j] };
  }));
  const up = V(0, 1, 0);

  return {
    view: { az: 32, el: 16, dist: 11.4, target: [0, 0, 0.5] },
    object: root,
    labels: [
      { text: '고정자(2차)', at: [-1.24, 1.24, 0.4], off: [-14, -12] },
      { text: '슬립링(1차 전원)', at: [0, 1.9, -1.65], off: [22, -12] },
      { text: '정류자(조정권선)', at: [0, -0.56, CZ - 0.25], off: [-20, 34], facing: [0, 0, 1] },
    ],
    update(t, p) {
      // 시간 막대 한 바퀴(8초) 동안 홈 간격의 정수배만큼 돌아 이음매가 보이지 않는다
      rotor.rotation.z = ((t % 8) / 8) * (Math.round(noLoad(p.th) * 2 * SLOTS) / SLOTS) * TAU;
      for (const q of pairs) {
        const a = (q.mid + (q.side * p.th) / 2) * RAD;
        q.arm.rotation.z = a;
        const tip = V((CR + 0.42) * Math.cos(a), (CR + 0.42) * Math.sin(a), q.z);
        const d = q.home.clone().sub(tip);
        q.lead.position.copy(tip).addScaledVector(d, 0.5);
        q.lead.scale.set(1, d.length(), 1);
        q.lead.quaternion.setFromUnitVectors(up, d.normalize());
      }
    },
  };
};
export default schrage;

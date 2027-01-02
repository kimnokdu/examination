import { Arrow3, extrude, ringShape, rod, slottedDisc, THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { inward, ringFront, shade, SHADE_AT, shadeSum } from './single-phase.math';

export interface ShadedParams {
  /** 공극의 자속 화살표 */
  flux: boolean;
  /** 셰이딩 코일의 전류 화살표 */
  ring: boolean;
  /** 회전자 가운데의 합성 자계 */
  sum: boolean;
}
export const PERIOD = 6;
const TAU = Math.PI * 2, L = 1.1, FRONT = L / 2, R = 0.94, FACE = 1, BACK = 1.34, YOKE = 1.78;
const UNIT = 0.55;
/** 자속 화살표의 가운데. 극과 셰이딩 코일을 덮지 않게 회전자 앞에 놓는다 */
const MID = 0.72;
/** 그림의 회전자가 도는 빠르기(동기속도의 배) */
const TURN = 0.6;

/** 셰이딩 코일형 전동기. 두 극이 좌우에 있고 축은 z 다 */
export default function shadedPole(k: Kit): Scene3D<ShadedParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = [k.mat(P.steel, { metal: 0.35, rough: 0.6 }), k.laminated(P.steel)];
  const iron = [k.mat(P.iron, { metal: 0.3, rough: 0.7 }), k.laminated(P.iron)];
  const copper = k.mat(P.copper, { metal: 0.55, rough: 0.35 }), wire = k.mat(P.a, { rough: 0.45, metal: 0.2 });
  g.add(new THREE.Mesh(extrude(ringShape(YOKE, YOKE + 0.26), L), steel));
  const { edge, end } = SHADE_AT;
  const arrows: { side: number; open: Arrow3; shaded: Arrow3; ring: Arrow3 }[] = [];
  for (const side of [0, Math.PI]) {
    const pole = new THREE.Group();
    // 극: 홈(edge)에서 둘로 갈라진 극편과 굵은 몸통
    pole.add(new THREE.Mesh(extrude(ringShape(FACE, BACK, -end, edge - 0.035), L), iron), new THREE.Mesh(extrude(ringShape(FACE, BACK, edge + 0.035, end), L), iron));
    pole.add(new THREE.Mesh(extrude(ringShape(BACK - 0.02, 1.46, -end, end), L), iron));
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.84, L), iron[0]); body.position.x = 1.6; pole.add(body);
    // 주권선: 몸통을 감은 네모 고리
    for (const x of [1.53, 1.63, 1.73]) { const [h, d] = [0.5, FRONT + 0.1]; pole.add(k.tube([V(x, h, d), V(x, -h, d), V(x, -h, -d), V(x, h, -d)], 0.048, wire, true, 80)); }
    // 셰이딩 코일: 홈과 극의 끝을 지나 감은 쪽을 한 바퀴 두른 굵은 구리 고리
    const at = (a: number, z: number) => V(Math.cos(a) * 1.17, Math.sin(a) * 1.17, z);
    const zr = FRONT + 0.07;
    pole.add(k.tube([at(edge, zr), at((edge + end) / 2, zr), at(end + 0.05, zr), at(end + 0.05, -zr), at((edge + end) / 2, -zr), at(edge, -zr)], 0.06, copper, true, 100));
    pole.rotation.z = side;
    g.add(pole);
    const a = { side, open: k.arrow(P.b, 0.055, 0.2), shaded: k.arrow(P.c, 0.055, 0.2), ring: k.arrow(P.accent, 0.04, 0.16) };
    g.add(a.open, a.shaded, a.ring);
    arrows.push(a);
  }

  const rotor = new THREE.Group();
  rotor.add(new THREE.Mesh(extrude(slottedDisc({ r: R, rSlot: R - 0.16, n: 14, width: 0.1, rHole: 0.13 }), L - 0.06), steel));
  const alu = k.mat(P.alu, { metal: 0.6, rough: 0.35 });
  for (let i = 0; i < 14; i++) { const q = (i * TAU) / 14; const b = k.mesh(rod(0.05, L, 14), alu); b.position.set(Math.cos(q) * 0.84, Math.sin(q) * 0.84, 0); rotor.add(b); }
  rotor.add(k.mesh(rod(0.13, L + 0.8, 32), k.mat(P.steel, { metal: 0.8, rough: 0.3 })));
  const mark = k.mesh(new THREE.BoxGeometry(0.12, 0.06, 0.02), k.mat(P.text, { rough: 0.8 })); mark.position.set(0.62, 0, FRONT - 0.01); rotor.add(mark);
  g.add(rotor);
  const sum = k.arrow(P.text, 0.05, 0.2);
  g.add(sum);

  return {
    view: { az: 22, el: 16, dist: 10 },
    object: g,
    labels: [
      { text: '셰이딩 코일', at: [Math.cos(end) * 1.2, Math.sin(end) * 1.2, FRONT + 0.1], color: '--m-copper', off: [0, -20], facing: [0, 0, 1] },
      { text: '주권선', at: [1.63, -0.55, FRONT + 0.1], color: '--ph-a', off: [0, 14], facing: [0, 0, 1] },
      { text: '감지 않은 쪽', at: [-Math.cos(0.75) * 1.25, Math.sin(0.75) * 1.25, FRONT + 0.05], off: [-4, -18], facing: [0, 0, 1], show: (p) => !p.flux },
    ],
    update(t, p) {
      const wt = (TAU * t) / PERIOD, b = shade(wt);
      for (const a of arrows) {
        const from = (q: number, r: number): [number, number, number] => [Math.cos(q + a.side) * r, Math.sin(q + a.side) * r, FRONT + 0.16];
        // 왼쪽 극에서도 자속의 방향은 오른쪽 극의 맞은편과 같다
        for (const [arrow, q, v] of [[a.open, SHADE_AT.open, b.open], [a.shaded, SHADE_AT.shaded, b.shaded]] as const) {
          const d = inward(q);
          arrow.set3(from(q, MID + ((a.side ? -1 : 1) * v * UNIT) / 2), [d.x, d.y, 0], v * UNIT);
          arrow.visible = arrow.visible && p.flux;
        }
        const d = ringFront(inward(SHADE_AT.shaded));
        const c = from((edge + end) / 2 + 0.02, 1.17), len = b.ring * 0.62;
        a.ring.set3([c[0] - (d.x * len) / 2, c[1] - (d.y * len) / 2, FRONT + 0.24], [d.x, d.y, 0], len);
        a.ring.visible = a.ring.visible && p.ring;
      }
      const s = shadeSum(wt), len = Math.hypot(s.x, s.y) * 0.42;
      sum.set3([0, 0, FRONT + 0.5], [s.x, s.y, 0], len);
      sum.visible = sum.visible && p.sum;
      rotor.rotation.z = TURN * wt;
    },
  };
}

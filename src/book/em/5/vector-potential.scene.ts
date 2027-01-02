import { THREE, V } from '../../../stage/kit';
import { heads, ring, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { coilA, wireA, wireB } from './curl.math';

export interface PotentialParams { shape: 'wire' | 'coil'; show: 'a' | 'ab' | 'loop' }
/** 직선 둘레에서 재는 거리와 네모 길, 솔레노이드의 반지름 1과 바깥 원 */
export const WIRE_R = [0.6, 1.2, 1.8];
const [R1, R2, HALF] = [0.6, 1.8, 0.85];
const COIL_R = [0.5, 1.3, 2];
export const SCALE = { wireA: 0.7, wireB: 0.5, coilA: 2.2, coilB: 1 };

const vectorPotential: SceneFactory<PotentialParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const path = mat(P.text, { rough: 0.6 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  const faint = mat(P.muted, { rough: 0.7, opacity: 0.5 });
  const arrowA = (from: THREE.Vector3, dir: THREE.Vector3, len: number) => kit.arrow(P.c, 0.045, 0.2).set3(from, dir, len);
  const arrowB = (from: THREE.Vector3, dir: THREE.Vector3, len: number) => kit.arrow(P.b, 0.04, 0.19).set3(from, dir, len);
  const up = V(0, 1, 0);
  /** 축 둘레의 자리와, 위에서 볼 때 시계 반대로 도는 방향 */
  const around = (r: number, deg: number, y = 0) => {
    const f = (deg * Math.PI) / 180;
    return { at: V(r * Math.cos(f), y, -r * Math.sin(f)), turn: V(-Math.sin(f), 0, -Math.cos(f)) };
  };

  // 직선 도선. 전류는 위로
  const wire = new THREE.Group();
  wire.add(kit.tube([V(0, -2, 0), V(0, 0, 0), V(0, 2, 0)], 0.09, copper));
  wire.add(kit.arrow(P.accent, 0.05, 0.24).set3([-0.24, 1.15, 0], [0, 1, 0], 0.8));
  const allA = new THREE.Group();
  for (const r of WIRE_R) allA.add(ring(r, faint, 0.008));
  for (const r of WIRE_R) for (const deg of [0, 90, 180, 270]) {
    const len = SCALE.wireA * wireA(r);
    const { at } = around(r, deg, -len / 2);
    allA.add(arrowA(at, up, len));
  }
  const allB = new THREE.Group();
  for (const r of WIRE_R) {
    allB.add(ring(r, faint, 0.01));
    for (const deg of [35, 155, 300]) {
      const { at, turn } = around(r, deg);
      const len = SCALE.wireB * wireB(r);
      allB.add(arrowB(at.addScaledVector(turn, -len / 2), turn, len));
    }
  }
  const box = new THREE.Group();
  const corners = [V(R1, -HALF, 0), V(R1, HALF, 0), V(R2, HALF, 0), V(R2, -HALF, 0)];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % 4];
    box.add(kit.tube([a, a.clone().lerp(b, 0.5), b], 0.022, path), heads([a, b], path, [i === 0 ? 0.92 : 0.82], 0.18));
  });
  const sheet = veil(kit, new THREE.PlaneGeometry(R2 - R1, 2 * HALF), P.b, 0.16);
  sheet.position.set((R1 + R2) / 2, 0, 0);
  box.add(sheet);
  for (const [r, deg] of [[R1, 0], [R2, 0]]) {
    const len = SCALE.wireA * wireA(r);
    box.add(arrowA(around(r, deg, -len / 2).at, up, len));
  }
  // 네모를 뒤로 지나는 B
  for (const r of [0.85, 1.2, 1.55]) for (const y of [-0.4, 0.4]) {
    const len = SCALE.wireB * wireB(r);
    box.add(arrowB(V(r, y, len / 2), V(0, 0, -1), len));
  }
  wire.add(allA, allB, box);

  // 솔레노이드. 전류는 위에서 볼 때 시계 반대, 속의 B 는 위로
  const coil = new THREE.Group();
  for (let i = -4; i <= 4; i++) {
    const turn = ring(1, copper, 0.035);
    turn.position.y = i * 0.36;
    coil.add(turn);
  }
  for (const y of [-0.72, 0.72]) coil.add(heads(Array.from({ length: 49 }, (_, i) => around(1, i * 7.5, y).at), flow, [0.1, 0.45, 0.8], 0.2));
  const coilB = new THREE.Group();
  for (const [x, z] of [[0, 0], [0.55, 0], [-0.55, 0], [0, 0.55], [0, -0.55]]) coilB.add(arrowB(V(x, 0.25, z), up, SCALE.coilB));
  const circles = new THREE.Group();
  const near = new THREE.Group();
  for (const r of COIL_R) {
    const g = r === COIL_R[2] ? circles : near;
    g.add(ring(r, faint, 0.01));
    for (const deg of [65, 115, 245, 295]) {
      const { at, turn } = around(r, deg);
      const len = SCALE.coilA * coilA(r);
      g.add(arrowA(at.addScaledVector(turn, -len / 2), turn, len));
    }
  }
  const loop = new THREE.Group();
  const outer = COIL_R[2];
  loop.add(ring(outer, path, 0.022));
  loop.add(heads(Array.from({ length: 97 }, (_, i) => around(outer, i * 3.75).at), path, [0.16, 0.41, 0.66, 0.91], 0.22));
  const core = veil(kit, new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), P.b, 0.28);
  loop.add(core);
  coil.add(coilB, near, circles, loop);
  root.add(wire, coil);

  const tagA = new THREE.Object3D();
  const tagB = new THREE.Object3D();
  const tagI = new THREE.Object3D();
  root.add(tagA, tagB, tagI);
  return {
    view: { az: 22, el: 24, dist: 11.2 },
    object: root,
    labels: [
      { text: '전류 I', at: tagI, color: '--flow', off: [-34, 0], show: (p) => p.shape === 'wire' },
      { text: 'A', at: tagA, color: '--ph-c', off: [14, -6], show: (p) => p.shape === 'wire' },
      // 코일의 이름표는 뒤로 돌아가면 흐려져, 속의 B 의 이름으로 읽히지 않는다
      { text: '전류 I', at: tagI, color: '--flow', off: [-34, 0], facing: [-0.5, 0, 0.87], show: (p) => p.shape === 'coil' },
      { text: 'A', at: tagA, color: '--ph-c', off: [14, -6], facing: [0.42, 0, 0.91], show: (p) => p.shape === 'coil' },
      { text: 'B', at: tagB, color: '--ph-b', off: [0, 18], show: (p) => p.shape === 'wire' && p.show !== 'a' },
      { text: 'B', at: tagB, color: '--ph-b', off: [0, -12], show: (p) => p.shape === 'coil' && p.show !== 'a' },
      { text: '닫힌 길', at: [R2, HALF, 0], off: [18, -12], show: (p) => p.shape === 'wire' && p.show === 'loop' },
      { text: '닫힌 길', at: [-outer, 0, 0], off: [-6, -18], show: (p) => p.shape === 'coil' && p.show === 'loop' },
    ],
    update(_, p) {
      wire.visible = p.shape === 'wire';
      coil.visible = p.shape === 'coil';
      allA.visible = p.show !== 'loop';
      allB.visible = p.show === 'ab';
      box.visible = p.show === 'loop';
      coilB.visible = p.show !== 'a';
      near.visible = p.show !== 'loop';
      loop.visible = p.show === 'loop';
      if (p.shape === 'wire') {
        tagI.position.set(-0.24, 1.8, 0);
        tagA.position.set(R1, (SCALE.wireA * wireA(R1)) / 2, 0);
        tagB.position.copy(p.show === 'loop' ? V(1.2, -0.4, -0.2) : around(WIRE_R[2], 300).at);
      } else {
        tagI.position.copy(around(1, 240, 0.72).at);
        tagA.position.copy(around(outer, 295).at);
        tagB.position.set(0, 0.25 + SCALE.coilB, 0);
      }
    },
  };
};
export default vectorPotential;

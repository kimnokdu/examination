import { THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { BELT, bend, field, LEN, plateShift, R, slotAt, SLOTS } from './linear.math';

export interface LinearParams { open: number }
const DEPTH = 1.3;
const YOKE = 48;
const PLATE = 24;
const GAP = 0.14;

/** 둥근 유도전동기를 잘라 펴면 리니어모터가 된다. 아래(바깥)가 1차, 위(안)가 2차 판 */
export default function linearMotor(k: Kit): Scene3D<LinearParams> {
  const { P } = k;
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const many = (m: THREE.Material, n: number, geo: THREE.BufferGeometry = unit) => { const x = new THREE.InstancedMesh(geo, m, n); x.frustumCulled = false; body.add(x); return x; };
  const steel = k.mat(P.steel, { metal: 0.4, rough: 0.55 });
  const yoke = many(steel, YOKE);
  const teeth = many(steel, SLOTS + 1);
  const wires = BELT.slice(0, 3).map(([ph]) => many(k.mat(P[ph], { rough: 0.4, metal: 0.2 }), 4));
  const glow = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, metalness: 0 });
  const gap = many(glow, YOKE);
  const alu = many(k.mat(P.alu, { metal: 0.6, rough: 0.35 }), PLATE + 1);
  const back = many(k.mat(P.iron, { metal: 0.4, rough: 0.6 }), PLATE + 1);
  const stripe = many(k.mat(P.text, { rough: 0.6, metal: 0 }), 5);
  const q = new THREE.Quaternion();
  const AXIS = V(0, 0, 1);
  const m4 = new THREE.Matrix4();
  /** s0~s1, 높이 h0~h1 을 채우는 토막 */
  const put = (mesh: THREE.InstancedMesh, i: number, s0: number, s1: number, h0: number, h1: number, open: number, depth = DEPTH, z = 0) => {
    const [s, h, w] = [(s0 + s1) / 2, (h0 + h1) / 2, Math.max(1e-4, s1 - s0)];
    const b = bend(s, h, open);
    const wide = Math.max(bend(s, h0, open).shrink, bend(s, h1, open).shrink);
    mesh.setMatrixAt(i, m4.compose(V(b.x, b.y, z), q.setFromAxisAngle(AXIS, b.a), V(w * (h1 > 0.3 || h0 < -0.4 ? wide * 1.01 : b.shrink), h1 - h0, depth)));
  };
  const [north, south, mid] = [new THREE.Color(P.north), new THREE.Color(P.south), new THREE.Color(P.surface)];
  const c = new THREE.Color();
  const tag = new THREE.Object3D(); const tagP = new THREE.Object3D(); body.add(tag, tagP);
  return {
    view: { az: 20, el: 20, dist: 11.6 }, object: g,
    labels: [
      { text: '1차(코일)', at: tag, off: [0, 16] },
      { text: '2차 판', at: tagP, off: [0, -14] },
    ],
    update(t, { open }) {
      // 둥근 것은 가운데에, 편 것은 바닥에 눕혀 놓는다
      body.position.y = -0.15 * open - R * (1 - open);
      for (let i = 0; i < YOKE; i++) {
        const [s0, s1] = [-LEN / 2 + (i * LEN) / YOKE, -LEN / 2 + ((i + 1) * LEN) / YOKE];
        put(yoke, i, s0, s1, -0.66, -0.38, open);
        put(gap, i, s0, s1, 0.02, GAP - 0.02, open, DEPTH * 0.98);
        const b = field((s0 + s1) / 2, t);
        gap.setColorAt(i, c.copy(mid).lerp(b > 0 ? north : south, Math.abs(b)));
      }
      const pitch = LEN / SLOTS;
      for (let i = 0; i < SLOTS; i++) {
        put(teeth, i, slotAt(i) + pitch * 0.25, slotAt(i) + pitch * (i === SLOTS - 1 ? 0.5 : 0.75), -0.4, 0, open);
        put(wires[i % 3], Math.floor(i / 3), slotAt(i) - pitch * 0.19, slotAt(i) + pitch * 0.19, -0.34, -0.06, open, DEPTH + 0.36);
      }
      // 이음새의 이는 반씩 나뉘어 양 끝에 있다
      put(teeth, SLOTS, -LEN / 2, -LEN / 2 + pitch * 0.25, -0.4, 0, open);
      const w = LEN / PLATE;
      const shift = ((plateShift(t) % LEN) + LEN) % LEN;
      let extra = 0;
      const piece = (i: number, s0: number, s1: number) => {
        put(alu, i, s0, s1, GAP, GAP + 0.1, open);
        put(back, i, s0, s1, GAP + 0.1, GAP + 0.28, open);
      };
      for (let i = 0; i < PLATE; i++) {
        const s0 = ((i * w + shift) % LEN) - LEN / 2;
        const s1 = Math.min(LEN / 2, s0 + w);
        piece(i, s0, s1);
        extra = Math.max(extra, s0 + w - LEN / 2);
      }
      piece(PLATE, -LEN / 2, -LEN / 2 + Math.max(1e-3, extra));
      for (let i = 0; i < 4; i++) {
        const s = ((i * 6 * w + shift) % LEN) - LEN / 2;
        put(stripe, i, s, Math.min(LEN / 2, s + 0.14), GAP - 0.005, GAP + 0.285, open, DEPTH + 0.02);
      }
      put(stripe, 4, 0, 1e-3, GAP + 0.15, GAP + 0.16, open, 0.01);
      for (const m of [yoke, teeth, ...wires, gap, alu, back, stripe]) m.instanceMatrix.needsUpdate = true;
      gap.instanceColor!.needsUpdate = true;
      const at = (o: THREE.Object3D, s: number, h: number) => { const b = bend(s, h, open); o.position.set(b.x, b.y, DEPTH / 2); };
      at(tag, 0, -0.66); at(tagP, 0, GAP + 0.3);
    },
  };
}

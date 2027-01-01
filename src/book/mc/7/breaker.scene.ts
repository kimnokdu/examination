import { rod, THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { mccb, type MccbMode } from './protect.math';

export interface BreakerParams { mode: MccbMode; period: number }
const RAD = Math.PI / 180;
const DEEP = 0.34;

/** 배선용차단기 한 극을 옆에서 가른 모양. 왼쪽이 전원, 오른쪽이 부하 */
export default function breaker(k: Kit): Scene3D<BreakerParams> {
  const { P } = k;
  const g = new THREE.Group();
  const copper = k.mat(P.copper, { metal: 0.6, rough: 0.35 });
  const steel = k.mat(P.steel, { metal: 0.7, rough: 0.3 });
  const iron = k.mat(P.iron, { metal: 0.4, rough: 0.55 });
  const shell = k.mat(P.muted, { rough: 0.9, metal: 0 });
  // 겉틀: 뒤판과 위아래 벽. 뒤판은 비치게 해 뒤로 돌려도 속이 보인다
  g.add(box(4.7, 2.5, 0.08, k.mat(P.line, { rough: 0.95, metal: 0, opacity: 0.2 }), [0, 0, -0.5]), box(4.7, 0.1, 0.9, shell, [0, -1.25, -0.08]),
    box(2.05, 0.1, 0.9, shell, [-1.32, 1.25, -0.08]), box(1.25, 0.1, 0.9, shell, [1.72, 1.25, -0.08]), box(0.1, 1.5, 0.9, shell, [2.32, 0.5, -0.08]), box(0.1, 1.5, 0.9, shell, [-2.32, 0.5, -0.08]));
  // 전원 쪽 도체와 고정접점
  g.add(box(1.45, 0.1, DEEP, copper, [-1.85, -0.6, 0]), box(0.1, 0.24, DEEP, copper, [-1.18, -0.48, 0]), box(0.24, 0.09, DEEP, steel, [-1.18, -0.33, 0]));
  // 가동접점 팔. 축은 (0.3, -0.1), 꼬리는 걸쇠에 걸린다
  const arm = new THREE.Group(); arm.position.set(0.3, -0.1, 0);
  const bar = (x0: number, y0: number, x1: number, y1: number, h: number, m: THREE.Material, d = DEEP * 0.8) => { const b = box(Math.hypot(x1 - x0, y1 - y0), h, d, m, [(x0 + x1) / 2, (y0 + y1) / 2, 0], 0.02); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); return b; };
  const armHub = k.mesh(rod(0.12, 0.5), steel);
  arm.add(bar(0, 0, -1.48, -0.08, 0.1, copper), box(0.24, 0.1, DEEP, steel, [-1.48, -0.145, 0]), bar(0, 0, 0.33, 0.5, 0.1, steel), armHub);
  g.add(arm);
  // 소호실: 아크를 나누는 철판
  for (let i = 0; i < 7; i++) g.add(box(0.42, 0.035, 0.6, steel, [-1.72, -0.2 + i * 0.19, -0.08], 0.01));
  // 전자석과 철편, 바이메탈
  g.add(box(0.14, 0.5, 0.5, iron, [1.7, -0.5, 0]), box(0.3, 0.12, 0.5, iron, [1.56, -0.7, 0]));
  const plate = new THREE.Group(); plate.position.set(1.18, -0.02, 0);
  plate.add(box(0.07, 0.62, 0.5, iron, [0, -0.33, 0], 0.01), box(0.05, 0.46, 0.12, iron, [0, 0.22, 0.27], 0.01), k.mesh(rod(0.06, 0.56), steel));
  g.add(plate);
  // 바이메탈은 잘게 나눈 토막으로 휘어진다. 아래가 고정
  const N = 12;
  const strip = [k.mat(P.a, { metal: 0.3, rough: 0.4 }), k.mat(P.steel, { metal: 0.5, rough: 0.4 })].map((m) => { const x = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, N); x.frustumCulled = false; g.add(x); return x; });
  const [BX, BY, BL] = [1.45, -0.62, 1.16];
  // 트립 걸쇠: 아래로 뻗은 팔을 왼쪽으로 밀면 왼쪽의 걸쇠가 들린다
  const latch = new THREE.Group(); latch.position.set(1.08, 0.85, 0);
  latch.add(k.mesh(rod(0.07, 0.62), steel), bar(0, 0, -0.32, 0, 0.09, k.mat(P.accent, { rough: 0.4 }), 0.24), box(0.09, 0.56, 0.24, k.mat(P.accent, { rough: 0.4 }), [-0.33, -0.24, 0], 0.02), box(0.06, 0.46, 0.68, k.mat(P.accent, { rough: 0.4 }), [0.02, -0.25, 0], 0.02));
  g.add(latch);
  // 부하 쪽 도체
  g.add(box(1.05, 0.1, DEEP, copper, [1.9, -0.92, 0]), box(0.12, 0.3, DEEP, copper, [1.36, -0.82, 0]));
  const braid = k.tube([V(0.3, -0.1, 0.05), V(0.62, -0.42, 0.12), V(1.0, -0.86, 0.14), V(1.3, -0.88, 0.1)], 0.045, copper, false, 40); g.add(braid);
  // 손잡이
  const handle = new THREE.Group(); handle.position.set(0.4, 0.95, 0);
  handle.add(box(0.26, 0.85, 0.34, k.mat(P.text, { rough: 0.7 }), [0, 0.42, 0], 0.06));
  g.add(handle);
  const arcM = k.mat('#ffb020', { glow: 1.4, rough: 0.5 });
  // 아크는 소호실 쪽으로 불룩하게 밀린다. 짧은 토막을 이어 그린다
  const ARC = 14;
  const arc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 12), arcM, ARC); arc.frustumCulled = false; g.add(arc);
  const beads = new Beads([V(-2.5, -0.5, 0.24), V(-1.18, -0.5, 0.24), V(-1.18, -0.2, 0.24), V(0.3, -0.1, 0.24), V(0.62, -0.42, 0.26), V(1.0, -0.86, 0.26), V(1.4, -0.84, 0.24), V(2.4, -0.84, 0.24)], k.mat(P.copper, { glow: 0.6, rough: 0.4 }), { n: 20, r: 0.055 });
  g.add(beads);
  const m4 = new THREE.Matrix4(); const q4 = new THREE.Quaternion(); const AXIS = V(0, 0, 1); const UP = V(0, 1, 0);
  const tip = new THREE.Object3D(); g.add(tip);
  return {
    view: { az: 14, el: 14, dist: 9.9, target: [0, 0.15, 0] }, object: g,
    labels: [
      { text: '접점', at: [-1.18, -0.33, 0.2], off: [6, 34], facing: [0, 0, 1] },
      { text: '소호실', at: [-1.72, 0.95, 0.2], off: [0, -14], facing: [0, 0, 1] },
      { text: '바이메탈', at: [1.45, 0.1, 0.2], off: [44, -4], facing: [0, 0, 1] },
      { text: '전자석', at: [1.7, -0.5, 0.3], off: [30, 4], facing: [0, 0, 1] },
      { text: '걸쇠', at: [1.08, 0.85, 0.2], off: [30, -4], facing: [0, 0, 1] },
    ],
    update(t, p) {
      const s = mccb(p.mode, (t % p.period) / p.period);
      arm.rotation.z = -38 * s.gap * RAD;
      latch.rotation.z = -32 * s.latch * RAD;
      handle.rotation.z = 24 * s.handle * RAD;
      // 철편의 아래가 오른쪽(전자석)으로 끌리면 위는 왼쪽으로 간다
      plate.rotation.z = 16 * s.magnet * RAD;
      // 다 데워지면 끝이 걸쇠의 팔에 막 닿는다
      const bend = 0.27 * s.heat * s.heat;
      const at = (u: number) => ({ x: BX - bend * u * u, y: BY + BL * u, a: Math.atan2(2 * bend * u, BL) });
      strip.forEach((m, j) => {
        for (let i = 0; i < N; i++) {
          const c = at((i + 0.5) / N);
          const off = (j - 0.5) * -0.05;
          m.setMatrixAt(i, m4.compose(V(c.x - Math.cos(c.a) * off, c.y - Math.sin(c.a) * off, 0), q4.setFromAxisAngle(AXIS, c.a), V(0.05, BL / N + 0.01, 0.34)));
        }
        m.instanceMatrix.needsUpdate = true;
      });
      // 아크: 고정접점과 가동접점 끝 사이
      const a = arm.rotation.z;
      const end = V(0.3 - 1.48 * Math.cos(a) + 0.2 * Math.sin(a), -0.1 - 1.48 * Math.sin(a) - 0.2 * Math.cos(a), 0);
      const from = V(-1.18, -0.28, 0);
      const bulge = Math.min(0.5, 2.2 * end.distanceTo(from));
      const on = (u: number) => from.clone().lerp(end, u).add(V(-4 * bulge * u * (1 - u), 0.3 * bulge * 4 * u * (1 - u), 0));
      arc.visible = s.arc;
      for (let i = 0; i < ARC; i++) {
        const [b, c] = [on(i / ARC), on((i + 1) / ARC)];
        const d = c.clone().sub(b);
        const len = Math.max(1e-3, d.length());
        arc.setMatrixAt(i, m4.compose(b.add(c).multiplyScalar(0.5), q4.setFromUnitVectors(UP, d.divideScalar(len)), V(1, len * 1.15, 1)));
      }
      arc.instanceMatrix.needsUpdate = true;
      beads.visible = s.gap === 0 && s.current > 0;
      beads.move(t * (s.current > 5 ? 0.9 : s.current > 1 ? 0.45 : 0.22));
    },
  };
}

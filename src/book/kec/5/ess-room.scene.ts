import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { PLINTH, RACK, room, type Place } from './ess.math';

export interface EssRoomParams { place: Place; part: 'all' | 'gap' | 'air' | 'base' }

/** 1 m 의 길이 */
export const S = 1.0;
const H = 2.6; // 방의 높이[m]
const FLOOR = PLINTH.normal * S;
const T = 0.08; // 벽 두께

export default function essRoom(k: Kit): Scene3D<EssRoomParams> {
  const { P } = k;
  const g = new THREE.Group();
  // 지표면
  const ground = box(8.4, 0.03, 4.6, k.mat(P.muted, { opacity: 0.4 }), [0.5, -0.015, 0], 0);
  g.add(ground);

  const wallMat = k.mat(P.alu, { opacity: 0.38, rough: 0.9, metal: 0, side: THREE.DoubleSide });
  const solid = k.mat(P.alu, { rough: 0.85, metal: 0 });
  const unit = () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), wallMat);
  const floor = unit();
  floor.material = solid;
  const back = unit(), left = unit(), right = unit(), ceil = unit();
  const edges = new THREE.Group();
  g.add(floor, back, left, right, ceil, edges);
  const edgeMat = k.mat(P.muted);
  const edgeLines = struts(Array.from({ length: 9 }, () => [V(0, 0, 0), V(0, 1, 0)] as const), 0.012, edgeMat, 6);
  edges.add(edgeLines);

  const paint = k.mat(P.paint, { rough: 0.45 });
  const dark = k.mat(P.iron, { rough: 0.6 });
  const racks = [0, 1].map(() => {
    const r = new THREE.Group();
    r.add(box(RACK.w * S, RACK.h * S, RACK.d * S, paint, [0, (RACK.h * S) / 2, 0]));
    for (let i = 0; i < 5; i++) r.add(box(RACK.w * S * 0.86, 0.05, 0.02, dark, [0, 0.22 + i * 0.34, (RACK.d * S) / 2 + 0.005], 0));
    g.add(r);
    return r;
  });
  // 전력변환장치: 방 밖
  const pcs = new THREE.Group();
  pcs.add(box(0.7, 1.3, 0.7, k.mat(P.steel, { rough: 0.5 }), [0, 0.65, 0]), box(0.4, 0.22, 0.02, dark, [0, 1.0, 0.36], 0));
  g.add(pcs);
  // 전력변환장치의 받침: 방바닥과 같은 높이
  const stand = box(0.8, FLOOR, 0.8, solid);
  g.add(stand);
  const cable = [struts(Array.from({ length: 3 }, () => [V(0, 0, 0), V(0, 1, 0)] as const), 0.03, k.mat(P.copper, { metal: 0.6 }), 8)];
  g.add(cable[0]);

  // 급속공기배출장치: 천장의 팬과 관
  const vent = new THREE.Group();
  const duct = k.mat(P.steel, { rough: 0.4, metal: 0.5 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.3, 24), duct);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 20), duct);
  pipe.position.y = 0.35;
  const arrow = k.arrow(P.accent, 0.035, 0.2);
  arrow.set3([0, 0.62, 0], [0, 1, 0], 0.5);
  vent.add(drum, pipe, arrow);
  g.add(vent);
  const camera = () => { const o = new THREE.Group(); o.add(box(0.22, 0.13, 0.13, dark, [0, 0, 0]), box(0.08, 0.08, 0.08, k.mat(P.accent), [0.13, -0.02, 0], 0.02)); g.add(o); return o; };
  const cam = camera(), outCam = camera();
  const stop = new THREE.Group();
  stop.add(box(0.24, 0.3, 0.08, solid, [0, 0, 0]));
  const button = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 24).rotateX(Math.PI / 2), k.mat(P.north, { glow: 0.2 }));
  button.position.z = 0.07;
  stop.add(button);
  g.add(stop);

  // 치수선
  const dimMat = k.mat(P.accent, { glow: 0.3 });
  const DIMS = 5;
  const dims = struts(Array.from({ length: DIMS * 3 }, () => [V(0, 0, 0), V(0, 1, 0)] as const), 0.016, dimMat, 6);
  g.add(dims);
  const dimTags = Array.from({ length: DIMS }, () => { const o = new THREE.Object3D(); g.add(o); return o; });
  const baseTag = new THREE.Object3D();
  g.add(baseTag);
  const baseDim = struts(Array.from({ length: 3 }, () => [V(0, 0, 0), V(0, 1, 0)] as const), 0.016, dimMat, 6);
  g.add(baseDim);

  const UP = V(0, 1, 0);
  const q = new THREE.Quaternion();
  const put = (m: THREE.InstancedMesh, i: number, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
    const d = b.clone().sub(a);
    const len = d.length() || 1e-6;
    m.setMatrixAt(i, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, d.divideScalar(len)), V(r, len, r)));
    m.instanceMatrix.needsUpdate = true;
  };
  const place3 = (o: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number) => { o.scale.set(w, h, d); o.position.set(x, y, z); };

  const tag = (x: number, y: number, z: number) => { const o = new THREE.Object3D(); o.position.set(x, y, z); g.add(o); return o; };
  const rackTag = tag(0, 0, 0), ventTag = tag(0, 0, 0), camTag = tag(0, 0, 0), outTag = tag(0, 0, 0), stopTag = tag(0, 0, 0), pcsTag = tag(0, 0, 0);
  const fmt = (v: number) => `${v} m`;
  const vals = (p: EssRoomParams) => {
    const r = room(p.place);
    return [r.side, r.front, r.back, p.place === 'annex' ? r.between : null, r.side];
  };

  return {
    view: { az: -24, el: 32, dist: 14, target: [0.3, 0.9, 0] },
    object: g,
    update(_t, p) {
      const r = room(p.place);
      const [W, D] = [r.width * S, r.depth * S];
      const x0 = -0.7 - W / 2, x1 = -0.7 + W / 2, z0 = -D / 2, z1 = D / 2;
      const top = FLOOR + H * S;
      place3(floor, W + 2 * T, FLOOR, D + T, -0.7, FLOOR / 2, -T / 2);
      place3(back, W + 2 * T, H * S, T, -0.7, FLOOR + (H * S) / 2, z0 - T / 2);
      place3(left, T, H * S, D, x0 - T / 2, FLOOR + (H * S) / 2, 0);
      place3(right, T, H * S, D, x1 + T / 2, FLOOR + (H * S) / 2, 0);
      // 천장은 위에서 내려다보는 장면에서 치운다
      ceil.visible = p.part !== 'gap';
      place3(ceil, W + 2 * T, T / 2, D + T, -0.7, top + T / 4, -T / 2);
      ceil.material = k.mat(P.alu, { opacity: 0.16, rough: 0.9, metal: 0, side: THREE.DoubleSide });
      const corners = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] as const;
      corners.forEach(([x, z], i) => put(edgeLines, i, V(x, FLOOR, z), V(x, top, z), 0.012));
      corners.forEach(([x, z], i) => { const [a, b] = corners[(i + 1) % 4]; put(edgeLines, 4 + i, V(x, top, z), V(a, top, b), 0.012); });
      put(edgeLines, 8, V(x0, FLOOR, z1), V(x1, FLOOR, z1), 0.012);

      const rz = z0 + (r.back + RACK.d / 2) * S;
      const rx = [x0 + (r.side + RACK.w / 2) * S, x1 - (r.side + RACK.w / 2) * S];
      racks.forEach((rack, i) => rack.position.set(rx[i], FLOOR, rz));
      const px = x1 + 1.0;
      pcs.position.set(px, FLOOR, rz);
      stand.position.set(px, FLOOR / 2, rz);
      baseTag.position.set(0, 0, 0);
      // 전지에서 전력변환장치로 가는 배선: 랙 위, 벽을 지나 내려온다
      const yc = FLOOR + RACK.h * S + 0.12;
      put(cable[0], 0, V(rx[0], yc, rz), V(px, yc, rz), 0.03);
      put(cable[0], 1, V(px, yc, rz), V(px, FLOOR + 1.3, rz), 0.03);
      put(cable[0], 2, V(rx[0], yc, rz), V(rx[0], FLOOR + RACK.h * S, rz), 0.03);

      vent.position.set(-0.7, top + 0.18, z0 + D * 0.4);
      cam.position.set(x0 + 0.2, top - 0.25, z0 + 0.2);
      stop.position.set(x0 + 0.32, FLOOR + 1.25, z1 - 0.02);
      rackTag.position.set(rx[1], FLOOR + RACK.h * S, rz);
      ventTag.position.set(-0.7, top + 0.75, z0 + D * 0.4);
      camTag.position.copy(cam.position);
      // 바깥의 CCTV: 오른쪽 벽의 바깥면
      outCam.position.set(x1 + T + 0.12, top - 0.35, z1 - 0.4);
      outTag.position.copy(outCam.position);
      stopTag.position.copy(stop.position);
      pcsTag.position.set(px, FLOOR + 0.5, rz + 0.36);

      // 치수선: 바닥 위에 눕힌다
      const y = FLOOR + 0.05;
      const front = rz + (RACK.d / 2) * S;
      const edge = rz - (RACK.d / 2) * S;
      const segs: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
        [V(x0, y, front + 0.14), V(rx[0] - (RACK.w / 2) * S, y, front + 0.14), V(0, 0, 1)],
        [V(rx[0], y, front), V(rx[0], y, z1), V(1, 0, 0)],
        // 뒤 간격은 랙에 가리지 않게 옆 통로에 긋는다
        [V(rx[1] + (RACK.w / 2) * S + 0.45, y, z0), V(rx[1] + (RACK.w / 2) * S + 0.45, y, edge), V(1, 0, 0)],
        [V(rx[0] + (RACK.w / 2) * S, y, rz), V(rx[1] - (RACK.w / 2) * S, y, rz), V(0, 0, 1)],
        [V(rx[1] + (RACK.w / 2) * S, y, front + 0.14), V(x1, y, front + 0.14), V(0, 0, 1)],
      ];
      const show = vals(p);
      const gap = p.part === 'gap';
      // 위에서 간격을 볼 때는 천장의 장치와 배선이 가리지 않게 치운다
      vent.visible = p.part === 'all' || p.part === 'air';
      cable[0].visible = !gap;
      segs.forEach(([a, b, n], i) => {
        const on = gap && show[i] !== null;
        const t = n.clone().multiplyScalar(0.1);
        put(dims, i * 3, a, b, on ? 0.016 : 0);
        put(dims, i * 3 + 1, a.clone().sub(t), a.clone().add(t), on ? 0.016 : 0);
        put(dims, i * 3 + 2, b.clone().sub(t), b.clone().add(t), on ? 0.016 : 0);
        dimTags[i].position.copy(a).add(b).multiplyScalar(0.5);
      });
      // 지표면에서 바닥까지의 높이
      const bx = x0 - 0.35;
      const base = p.part === 'base';
      put(baseDim, 0, V(bx, 0, z1), V(bx, FLOOR, z1), base ? 0.028 : 0);
      put(baseDim, 1, V(bx - 0.12, 0, z1), V(bx + 0.12, 0, z1), base ? 0.028 : 0);
      put(baseDim, 2, V(bx - 0.12, FLOOR, z1), V(x0 - T, FLOOR, z1), base ? 0.028 : 0);
      baseTag.position.set(bx, FLOOR / 2, z1);
    },
    labels: [
      { text: '이차전지 랙', at: rackTag, off: [0, -14], show: (p) => p.part !== 'base' && p.part !== 'gap' },
      { text: '이차전지', at: rackTag, off: [0, -10], show: (p) => p.part === 'gap' },
      { text: '전력변환장치', at: pcsTag, off: [0, 26], facing: [0.6, 0, 0.8], show: (p) => p.part !== 'gap' },
      { text: '급속 배출', at: ventTag, show: (p) => p.part === 'air' },
      { text: 'CCTV', at: camTag, off: [-6, -16], show: (p) => p.part === 'air' },
      { text: 'CCTV', at: outTag, off: [14, -16], facing: [1, 0, 0.3], show: (p) => p.part === 'air' },
      { text: '비상정지', at: stopTag, off: [0, 24], facing: [-0.2, 0, 1], show: (p) => p.part === 'air' },
      ...[0, 1, 2, 3, 4].map((i) => ({
        text: (_t: number, p: EssRoomParams) => fmt(vals(p)[i] ?? 1),
        at: dimTags[i],
        off: (i === 3 ? [0, -12] : i === 1 || i === 2 ? [22, 0] : [0, 14]) as [number, number],
        color: '--accent',
        show: (p: EssRoomParams) => p.part === 'gap' && vals(p)[i] !== null,
      })),
      { text: '0.3 m', at: baseTag, off: [-14, -24], color: '--accent', facing: [-0.5, 0, 0.9], show: (p) => p.part === 'base' },
      { text: '지표면', at: [2.6, 0, 1.9], off: [0, 14], show: (p) => p.part === 'base' },
    ],
  };
}

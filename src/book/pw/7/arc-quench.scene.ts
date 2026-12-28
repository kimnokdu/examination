import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, grid, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { at, extinction } from './arc.math';
import { FACE, GAP, LID, PERIOD, PISTON, PUFFER, SEP, TOP_CYCLES } from './quench.math';
import { makeArc } from './parts/arc';

export interface QuenchParams { kind: 'vacuum' | 'gas' | 'oil' }

/** 세로로 선 소호실을 앞쪽 반을 잘라 낸 모습. 위가 고정 접점, 아래가 가동 접점이다 */
export default function arcQuench(k: Kit): Scene3D<QuenchParams> {
  const { P } = k;
  const g = new THREE.Group();
  const copper = k.mat(P.copper, { metal: 0.55, rough: 0.35 });
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.45 });
  const shell = (color: string, r: number, h: number, y: number, opacity: number) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, true, Math.PI / 2, Math.PI), k.mat(color, { opacity, side: THREE.DoubleSide, rough: 0.6 }));
    m.position.y = y;
    return m;
  };
  const disc = (r: number, h: number, y: number, m: THREE.Material) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32), m);
    d.position.y = y;
    return d;
  };
  // 용기: 절연통과 위아래 뚜껑
  g.add(shell(P.alu, 1.15, 1.4 - LID.y, (1.4 + LID.y) / 2, 0.3), disc(1.2, 0.1, 1.4, steel), disc(1.2, LID.h, LID.y, steel), grid(k, 8, 8, -2.65));
  // 고정 접점
  g.add(struts([[V(0, FACE + 0.16, 0), V(0, 1.75, 0)]], 0.13, copper, 16), disc(0.32, 0.16, FACE + 0.08, copper));
  // 가동 접점
  const mover = new THREE.Group();
  mover.add(disc(0.32, 0.16, FACE - 0.08, copper), struts([[V(0, FACE - 0.16, 0), V(0, -1.95, 0)]], 0.13, copper, 16));
  g.add(mover);

  const groups = { vacuum: new THREE.Group(), gas: new THREE.Group(), oil: new THREE.Group() };
  g.add(groups.vacuum, groups.gas, groups.oil);

  // 진공: 금속 증기 차폐통과 벨로스, 사방으로 퍼지는 금속 증기
  groups.vacuum.add(shell(P.steel, 0.78, 1.25, 0.05, 0.45));
  const bellows = Array.from({ length: 6 }, () => new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 28).rotateX(Math.PI / 2), steel));
  // 벨로스의 위 끝은 가동 접점의 대에 붙어 함께 움직인다
  const collar = disc(0.3, 0.08, 0, steel);
  groups.vacuum.add(...bellows, collar);
  const vapor = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), k.mat(P.copper, { glow: 0.4 }), 60);
  vapor.frustumCulled = false;
  groups.vacuum.add(vapor);

  // 가스: 가동 접점과 함께 내려가는 노즐과 압축 실린더, 고정 피스톤
  // 노즐도 앞쪽 반을 잘라 속의 접점과 아크가 보이게 한다
  const profile = [[0.4, -0.5], [0.56, -0.5], [0.56, 0.05], [0.42, 0.22], [0.56, 0.42], [0.5, 0.45], [0.34, 0.24], [0.34, 0.12], [0.4, 0.02]].map(([r, y]) => new THREE.Vector2(r, y));
  const nozzle = new THREE.Mesh(new THREE.LatheGeometry(profile, 24, Math.PI / 2, Math.PI), k.mat(P.muted, { opacity: 0.55, side: THREE.DoubleSide, rough: 0.7 }));
  const puffer = shell(P.steel, 0.57, PUFFER.top - PUFFER.bottom, 0, 0.75);
  // 아래 끝의 테: 내려오는 것이 실린더임이 보이게 한다
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.035, 8, 32, Math.PI).rotateX(-Math.PI / 2), steel);
  rim.position.y = -(PUFFER.top - PUFFER.bottom) / 2;
  puffer.add(rim);
  const piston = disc(0.53, PISTON.h, PISTON.y, k.mat(P.iron, { metal: 0.4, rough: 0.5 }));
  const stays = struts([-0.42, 0.42].map((x): [THREE.Vector3, THREE.Vector3] => [V(x, LID.y, -0.2), V(x, PISTON.y, -0.2)]), 0.05, steel);
  const flow = [-1, 1].map((s) => new Beads([V(s * 0.45, -0.72, 0.12), V(s * 0.45, -0.3, 0.12), V(s * 0.3, -0.02, 0.12), V(s * 0.14, 0.12, 0.12), V(s * 0.45, 0.55, 0.12), V(s * 0.7, 0.85, 0.12)], k.mat(P.b, { glow: 0.4 }), { n: 9, r: 0.045 }));
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.025, 6, 4), k.mat(P.b, { opacity: 0.55 }), 90);
  for (let i = 0; i < 90; i++) {
    const a = Math.PI / 2 + Math.PI * ((i * 0.618) % 1);
    const r = 0.7 + 0.35 * ((i * 0.317) % 1);
    dots.setMatrixAt(i, new THREE.Matrix4().makeTranslation(r * Math.sin(a), -1.2 + 2.4 * ((i * 0.177) % 1), r * Math.cos(a)));
  }
  dots.frustumCulled = false;
  groups.gas.add(nozzle, puffer, piston, stays, ...flow, dots);

  // 유입: 절연유와 아크 둘레의 기포
  groups.oil.add(shell(P.paint, 1.1, 1.0 - LID.y - LID.h / 2, (1.0 + LID.y + LID.h / 2) / 2, 0.28));
  const surface = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40, 0, Math.PI), k.mat(P.paint, { opacity: 0.4, side: THREE.DoubleSide }));
  surface.rotation.x = -Math.PI / 2;
  surface.position.y = 1.0;
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), k.mat(P.surface, { opacity: 0.45, rough: 0.2 }));
  const rise = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), k.mat(P.surface, { opacity: 0.75, rough: 0.2 }), 24);
  rise.frustumCulled = false;
  groups.oil.add(surface, bubble, rise);

  const arcs = Array.from({ length: 5 }, () => makeArc(k, 0.024, 8));
  for (const a of arcs) g.add(a.mesh);

  // '아크' 이름이 따라갈 접점 사이의 가운데
  const spot = new THREE.Object3D();
  g.add(spot);

  // '압축 실린더' 이름은 내려오는 실린더를 따라간다
  const can = new THREE.Object3D();
  // '가동 접점' 이름도 접점을 따라간다
  const tip = new THREE.Object3D();
  g.add(can, tip);

  const m = new THREE.Matrix4();
  const now = (t: number) => (((t / PERIOD) % 1) + 1) % 1 * TOP_CYCLES;
  const END = extinction(SEP);

  return {
    view: { az: 16, el: 12, dist: 10.4, target: [0, -0.3, 0] },
    object: g,
    update(t, { kind }) {
      const tau = now(t);
      const n = at(tau, SEP);
      const travel = GAP * n.gap;
      mover.position.y = -travel;
      spot.position.set(0, FACE - travel / 2, 0.35);
      for (const [name, group] of Object.entries(groups)) group.visible = name === kind;
      // 벨로스: 가동 접점을 따라 늘어난다
      const base = LID.y + LID.h / 2;
      const end = -0.65 - travel;
      bellows.forEach((b, i) => { b.position.y = base + ((i + 0.5) / 6) * (end - base); });
      collar.position.y = end;
      // 금속 증기: 아크가 있는 동안 퍼져 나가고, 꺼진 뒤 차폐통에 붙어 사라진다
      const after = (tau - END) / 0.2;
      vapor.visible = tau >= SEP && after < 1;
      for (let i = 0; i < 60; i++) {
        const u = n.arc ? (i * 0.137 + t * 0.9) % 1 : Math.min(1, ((i * 0.137) % 1) + Math.max(0, after));
        const a = i * 2.39996;
        const r = 0.15 + 0.6 * u;
        const y = FACE - travel / 2 + (((i * 0.29) % 1) - 0.5) * (travel + 0.3) * u;
        const z = r * Math.sin(a);
        vapor.setMatrixAt(i, m.makeTranslation(r * Math.cos(a), y, z > 0.3 ? -z : z));
      }
      vapor.instanceMatrix.needsUpdate = true;
      nozzle.position.y = FACE - travel - 0.02;
      puffer.position.y = (PUFFER.top + PUFFER.bottom) / 2 - travel;
      can.position.set(0.57, puffer.position.y - 0.12, 0);
      tip.position.set(-0.34, FACE - travel - 0.1, 0);
      const blowing = tau >= SEP && tau < END + 0.3;
      for (const f of flow) { f.visible = blowing; f.move(t * 0.8); }
      // 아크 열로 기름이 분해되어 생긴 수소 기포
      const grow = Math.max(0, Math.min(1, (tau - SEP) / (END - SEP)));
      const shrink = Math.max(0, 1 - Math.max(0, tau - END) / 0.5);
      bubble.visible = tau >= SEP && shrink > 0;
      bubble.scale.setScalar(Math.max(0.01, 0.62 * grow * shrink));
      bubble.position.set(0, FACE - travel / 2, 0);
      rise.visible = tau >= SEP;
      for (let i = 0; i < 24; i++) {
        const born = SEP + (i / 24) * (END - SEP);
        const up = tau - born;
        const y = FACE - travel / 2 + up * 0.8;
        const size = up > 0 && y < 0.98 ? 0.03 + 0.04 * ((i * 0.61) % 1) : 1e-4;
        const x = (((i * 0.37) % 1) - 0.5) * 1.3;
        rise.setMatrixAt(i, m.makeScale(size, size, size).setPosition(x, Math.min(y, 0.98), -0.15 - ((i * 0.23) % 1) * 0.5));
      }
      rise.instanceMatrix.needsUpdate = true;
      arcs.forEach((a, i) => {
        // 진공에서는 여러 가닥으로 퍼지고, 가스와 기름에서는 한 줄기로 조인다
        const many = kind === 'vacuum';
        a.mesh.visible = n.arc && travel > 0.005 && (many || i === 0);
        if (!a.mesh.visible) return;
        const x = many ? (i - 2) * 0.11 : 0;
        const z = many ? (i % 2 ? 0.12 : -0.08) : 0;
        a.set(V(x, FACE, z), V(x, FACE - travel, z), t, many ? 0.04 : 0.09, i, many ? 1 : 2.2);
      });
    },
    labels: [
      { text: '고정 접점', at: [0, 1.05, 0.14], off: [-54, 0] },
      { text: '가동 접점', at: tip, off: [-44, 8] },
      { text: (t) => { const n = at(now(t), SEP); return n.arc ? '아크' : n.gap > 0 ? '벌어진 틈' : '맞닿은 접점'; }, at: spot, off: [78, -6] },
      { text: '금속 증기 차폐통', at: [0, -0.45, 0], off: [82, 4], show: (p) => p.kind === 'vacuum' },
      { text: '벨로스', at: [0, -1.4, 0], off: [52, 4], show: (p) => p.kind === 'vacuum' },
      { text: '노즐', at: [0, -0.3, 0], off: [62, 6], show: (p) => p.kind === 'gas' },
      { text: '압축 실린더', at: can, off: [50, 6], facing: [0.6, 0, 0.8], show: (p) => p.kind === 'gas' },
      { text: '고정 피스톤', at: [-0.53, PISTON.y, 0], off: [-48, 2], show: (p) => p.kind === 'gas' },
      { text: (t) => (now(t) >= SEP && now(t) < END + 0.5 ? '절연유와 수소 기포' : '절연유'), at: [0, -0.5, 0], off: [86, 4], show: (p) => p.kind === 'oil' },
    ],
  };
}

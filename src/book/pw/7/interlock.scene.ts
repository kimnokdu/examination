import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, struts, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { makeArc } from './parts/arc';
import { flows, type Board } from './switching.math';

export interface InterlockParams {
  board: Board;
  /** 날과 차단기 접점이 열린 정도(0 닫힘 ~ 1 다 열림). 옮겨 가는 동안은 그 사이다 */
  open: readonly number[];
}

/** 날이 다 열리면 선 방향에서 이만큼 들린다 */
const SWING = (68 * Math.PI) / 180;
/** 전선과 접점의 높이 */
const Y = 0.3;

/**
 * 한 상만 그린 수전 선로: 모선(전원) - 전원 쪽 단로기 - 차단기 - 부하 쪽 단로기 - 부하. 왼쪽이 전원이다.
 */
export default function interlock(k: Kit): Scene3D<InterlockParams> {
  const { P } = k;
  const g = new THREE.Group();
  const copper = k.mat(P.copper, { metal: 0.5, rough: 0.35 });
  const porcelain = k.mat(P.iron, { rough: 0.35 });
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.45 });

  const insulator = (x: number) => {
    const profile: [number, number][] = [[0.02, -0.95]];
    for (let i = 0; i < 5; i++) { const y = -0.95 + i * 0.22; profile.push([0.1, y + 0.02], [0.19, y + 0.08], [0.1, y + 0.16]); }
    profile.push([0.1, Y - 0.1], [0.02, Y - 0.08]);
    const m = turned(profile, porcelain, 24);
    m.position.x = x;
    g.add(m, box(0.2, 0.14, 0.24, steel, [x, Y - 0.04, 0]));
  };
  g.add(box(6.9, 0.14, 1.0, k.mat(P.iron, { rough: 0.7 }), [0, -1.03, 0]), grid(k, 9, 9, -1.11));
  for (const x of [-2.9, -2.2, -1.2, 1.2, 2.2]) insulator(x);
  // 모선
  g.add(struts([[V(-2.9, Y, -0.75), V(-2.9, Y, 0.75)]], 0.08, copper, 12));
  // 고정 전선
  const wire = (a: THREE.Vector3, b: THREE.Vector3) => g.add(struts([[a, b]], 0.035, copper, 8));
  wire(V(-2.9, Y, 0), V(-2.2, Y, 0));
  wire(V(-1.2, Y, 0), V(-0.45, Y, 0));
  wire(V(0.45, Y, 0), V(1.2, Y, 0));
  wire(V(2.2, Y, 0), V(3.0, Y, 0));
  // 부하
  g.add(box(0.55, 1.0, 0.7, k.mat(P.steel, { rough: 0.7 }), [3.0, -0.46, 0], 0.08));
  wire(V(3.0, Y, 0), V(3.0, 0.02, 0));

  // 차단기: 속이 비치는 통 안에 두 부싱과 오르내리는 가동 접점
  g.add(box(1.25, 0.85, 0.75, k.mat(P.steel, { opacity: 0.22, metal: 0.3, side: THREE.DoubleSide }), [0, -0.42, 0], 0.1));
  g.add(box(0.5, 0.11, 0.5, steel, [0, -0.91, 0]));
  for (const x of [-0.45, 0.45]) {
    g.add(struts([[V(x, -0.3, 0), V(x, Y, 0)]], 0.05, copper, 10));
    const bush = turned([[0.09, -0.04], [0.15, 0.02], [0.09, 0.08], [0.15, 0.14], [0.08, 0.2]], porcelain, 20);
    bush.position.set(x, -0.04, 0);
    g.add(bush);
  }
  const mover = new THREE.Group();
  mover.add(box(1.04, 0.09, 0.2, copper, [0, -0.345, 0]), struts([[V(0, -0.38, 0), V(0, -0.62, 0)]], 0.045, steel));
  g.add(mover);

  // 단로기 둘: 오른쪽 경첩에서 들리는 날
  const scorch = k.mat('#2b2320', { rough: 1, metal: 0 });
  const blades = [-1.2, 2.2].map((hinge) => {
    const jaw = V(hinge - 1.0, Y, 0);
    const group = new THREE.Group();
    group.position.set(hinge, Y, 0);
    group.add(box(1.06, 0.07, 0.13, copper, [-0.5, 0, 0], 0.02), box(0.08, 0.2, 0.08, k.mat(P.muted), [-0.86, 0.1, 0], 0.02));
    // 물림쇠: 날의 앞뒤를 문다
    g.add(box(0.14, 0.2, 0.04, steel, [jaw.x, Y + 0.02, 0.095], 0), box(0.14, 0.2, 0.04, steel, [jaw.x, Y + 0.02, -0.095], 0));
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 14).rotateX(Math.PI / 2), steel);
    pin.position.set(hinge, Y, 0);
    const mark = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), scorch);
    mark.position.copy(jaw);
    const arc = makeArc(k, 0.038, 10);
    g.add(group, pin, mark, arc.mesh);
    return { hinge, jaw, group, mark, arc };
  });

  // 전류: 토막마다 구슬. 날 위의 토막은 아크가 있으면 감춘다
  const bead = k.mat(P.accent, { glow: 0.5, rough: 0.3, metal: 0 });
  const run = (pts: THREE.Vector3[], n: number) => { const b = new Beads(pts, bead, { n, r: 0.07 }); g.add(b); return b; };
  const lift = 0.09;
  const along = (x0: number, x1: number) => [V(x0, Y + lift, 0), V(x1, Y + lift, 0)];
  const fixed = [run(along(-2.9, -2.2), 3), run([...along(-1.2, -0.45), V(-0.45, -0.25, 0), V(0.45, -0.25, 0), V(0.45, Y + lift, 0), V(1.2, Y + lift, 0)], 12), run(along(2.2, 3.0), 3)];
  const onBlade = [run(along(-2.2, -1.2), 4), run(along(1.2, 2.2), 4)];

  return {
    view: { az: 14, el: 18, dist: 10.8, target: [0.05, 0.1, 0] },
    object: g,
    update(t, { board, open }) {
      const on = flows(board);
      mover.position.y = -0.24 * open[1];
      blades.forEach((b, i) => {
        const id = i === 0 ? 'ds1' : 'ds2';
        const u = open[i === 0 ? 0 : 2];
        const a = SWING * u;
        b.group.rotation.z = -a;
        const tip = V(b.hinge - Math.cos(a), Y + Math.sin(a), 0);
        b.arc.mesh.visible = board.arc === id && u > 0.02;
        if (b.arc.mesh.visible) b.arc.set(b.jaw, tip, t, 0.13);
        b.mark.visible = board.burnt.includes(id);
        onBlade[i].visible = on && u < 0.02;
        onBlade[i].move(t * 0.5);
      });
      for (const f of fixed) { f.visible = on; f.move(t * 0.25); }
    },
    // 단로기 이름은 받침 위, 두 애자 사이에 두어 날과 아크를 가리지 않는다. 아크 이름에는 어느 단로기인지 적는다
    labels: [
      { text: '전원 쪽 DS1', at: [-1.7, -0.42, 0.2], facing: [-0.75, 0, 0.66] },
      { text: '부하 쪽 DS2', at: [1.7, -0.58, 0.2], facing: [0.75, 0, 0.66] },
      // 옆에서는 흐려지게 앞을 좁게 본다
      { text: '차단기 CB', at: [0, -0.82, 0.4], off: [0, 14], facing: [0.28, 0, 0.96] },
      { text: '모선', at: [-2.9, 0.42, -0.6], off: [0, -14], facing: [-0.75, 0, -0.66] },
      { text: '부하', at: [3.0, -0.55, 0.36], facing: [0.75, 0, 0.66] },
      { text: '아크(DS1)', at: [-1.9, 1.5, 0], color: '--text', show: (p) => p.board.arc === 'ds1' },
      { text: '아크(DS2)', at: [1.5, 1.5, 0], color: '--text', show: (p) => p.board.arc === 'ds2' },
    ],
  };
}

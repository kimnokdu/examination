import { extrude, ringShape, rod, THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { current, force as push, forceLength } from './arago-disc.math';

export interface AragoParams { slip: number }
const TAU = Math.PI * 2;
export const TURN = 9; // 자석이 한 바퀴 도는 시간(초)
const R = 1.35;

/** 아라고의 원판. 축은 y, 위에서 볼 때 반시계 방향이 + */
export default function aragoDisc(k: Kit): Scene3D<AragoParams> {
  const { P } = k;
  const g = new THREE.Group();
  const at = (r: number, a: number, y = 0) => V(r * Math.cos(a), y, -r * Math.sin(a));

  const disc = new THREE.Group();
  const copper = k.mat(P.copper, { metal: 0.85, rough: 0.28 });
  const plate = new THREE.Mesh(extrude(ringShape(0.07, R), 0.05), copper); plate.rotation.x = Math.PI / 2;
  disc.add(plate);
  const mark = k.mesh(new THREE.BoxGeometry(0.42, 0.012, 0.06), k.mat(P.text, { rough: 0.9 })); mark.position.copy(at(0.42, 0, 0.033)); disc.add(mark);
  for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; const s = k.mesh(new THREE.BoxGeometry(0.1, 0.008, 0.014), k.mat(P.text, { rough: 0.9 })); s.position.copy(at(R - 0.09, a, 0.03)); s.rotation.y = a; disc.add(s); }
  const post = k.mesh(rod(0.055, 1.7, 24), k.mat(P.steel, { metal: 0.8, rough: 0.3 })); post.rotation.x = Math.PI / 2; post.position.y = -0.5;
  const foot = k.mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.12, 48), k.mat(P.paint, { metal: 0.3, rough: 0.5 })); foot.position.y = -1.35;
  g.add(disc, post, foot);

  // 말굽자석: 위 다리가 N극, 아래 다리가 S극
  const mag = new THREE.Group();
  const [n, s] = [k.mat(P.north, { rough: 0.4 }), k.mat(P.south, { rough: 0.4 })];
  const [x0, x1, h] = [0.9, 1.72, 0.42];
  const leg = (y: number, m: THREE.Material) => { const b = k.mesh(new THREE.BoxGeometry(x1 - x0, 0.26, 0.44), m); b.position.set((x0 + x1) / 2, y, 0); return b; };
  // 위 다리는 비쳐 보이게 해서 그 밑의 전류와 힘을 가리지 않는다
  mag.add(leg(h, k.mat(P.north, { rough: 0.4, opacity: 0.42 })), leg(-h, s));
  for (const [y, m] of [[h / 2 + 0.065, n], [-h / 2 - 0.065, s]] as const) { const b = k.mesh(new THREE.BoxGeometry(0.26, h + 0.13, 0.44), m); b.position.set(x1, y, 0); mag.add(b); }
  for (const z of [-0.12, 0.12]) for (const x of [1.0, 1.2]) mag.add(k.arrow(P.b, 0.014, 0.09).set3([x, h - 0.14, z], [0, -1, 0], 2 * h - 0.3));
  g.add(mag);

  // 전류와 힘의 방향은 벡터곱으로 낸다
  const J = V(...current(1)).normalize();
  const F = V(...push(1)).normalize();
  // 고리의 점은 바깥으로 흐르는 차례로 적었다. 셈이 반대로 나오면 뒤집는다
  const way = Math.sign(J.x);

  // 맴돌이 전류: 자석 밑에서는 바깥으로, 양옆으로 돌아온다. 자석과 함께 움직인다.
  // 전류는 뒤처짐에 비례하므로 굵기가 다른 고리 다섯 벌 가운데 하나를 보인다
  const eddy = new THREE.Group();
  const loop = k.mat(P.accent, { rough: 0.4, glow: 0.4 });
  const levels = [0.2, 0.4, 0.6, 0.8, 1].map((level) => {
    const o = new THREE.Group();
    for (const side of [1, -1]) {
      const pts = [[0.5, 0.06], [0.9, 0.08], [1.24, 0.08], [1.26, 0.32], [1.02, 0.56], [0.7, 0.54], [0.48, 0.3]].map(([r, a]) => at(r, a * side, 0.06));
      o.add(k.tube(pts, 0.034 * level, loop, true, 120));
      const head = (r: number, a: number, dir: THREE.Vector3) => { const c = k.mesh(new THREE.ConeGeometry(0.035 + 0.04 * level, 0.13 + 0.05 * level, 16), loop); c.position.copy(at(r, a * side, 0.06)); c.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); o.add(c); };
      head(0.8, 0.077, J.clone());
      const [p0, p1] = [at(1.02, 0.56 * side), at(0.7, 0.54 * side)];
      head(0.86, 0.552, p1.sub(p0).multiplyScalar(way));
    }
    eddy.add(o);
    return { level, o };
  });
  const arrow = k.arrow(P.force, 0.045, 0.22);
  eddy.add(arrow);
  g.add(eddy);

  const tagN = new THREE.Object3D(); tagN.position.set(x1 + 0.13, h * 0.62, 0); mag.add(tagN);
  const tagS = new THREE.Object3D(); tagS.position.set(x1 + 0.13, -h * 0.62, 0); mag.add(tagS);
  const tagF = new THREE.Object3D(); eddy.add(tagF);
  return {
    view: { az: 30, el: 40, dist: 6.9, target: [0, -0.2, 0] },
    object: g,
    labels: [
      { text: 'N', at: tagN, color: '--pole-n' }, { text: 'S', at: tagS, color: '--pole-s' },
      { text: '힘', at: tagF, color: '--force', show: (p) => p.slip >= 0.1 },
    ],
    update(t, p) {
      const a = (TAU * t) / TURN;
      mag.rotation.y = a; eddy.rotation.y = a;
      disc.rotation.y = a * (1 - p.slip);
      eddy.visible = p.slip > 0;
      const near = levels.reduce((m, x) => (Math.abs(x.level - p.slip) < Math.abs(m.level - p.slip) ? x : m));
      for (const x of levels) x.o.visible = x === near;
      const len = forceLength(p.slip);
      const from = at(1.08, 0, 0.07);
      arrow.set3(from, F, len);
      // 이름은 화살촉을 덮지 않게 끝에서 축 쪽으로 비켜 놓는다
      tagF.position.copy(from.add(F.clone().multiplyScalar(len))).add(V(-0.34, 0.06, 0));
    },
  };
}

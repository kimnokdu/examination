import { arcPoints, extrude, ringShape, rod, THREE, V } from '../../../stage/kit';
import type { SceneFactory } from '../../../stage/types';
import { barAngle, barCurrent, barForce, BARS, netTorque, turned, type Drive } from './motor.math';

export type MotorForceParams = Drive & { one: boolean };
const RAD = Math.PI / 180;
/** 도체가 놓인 반지름, 도체 끝의 z, 자극의 길이 */
const [R, ZF, PL] = [1.14, 0.82, 1.1];
const LEVELS = 10;

/** 자극 사이의 전기자. 도체마다 전류의 표시와 둘레를 따라 받는 힘 */
const motorForce: SceneFactory<MotorForceParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const north = mat(P.north, { rough: 0.45, opacity: 0.42, side: THREE.DoubleSide });
  const south = mat(P.south, { rough: 0.45, opacity: 0.42, side: THREE.DoubleSide });
  const poles = ([1, -1] as const).map((side) => {
    const mid = side < 0 ? Math.PI : 0;
    const m = new THREE.Mesh(extrude(ringShape(1.66, 2.08, mid - 55 * RAD, mid + 55 * RAD), PL), north);
    root.add(m);
    return { side, m };
  });
  // 공극의 자속. 왼쪽과 오른쪽 자극에 셋씩
  const flux = [-32, 0, 32, 148, 180, 212].map((deg) => ({ deg, a: kit.arrow(P.b, 0.022, 0.14) }));
  root.add(...flux.map((f) => f.a));

  const rotor = new THREE.Group();
  const core = new THREE.Mesh(rod(1.04, PL, 48), mat(P.iron, { metal: 0.35, rough: 0.65 }));
  const shaft = kit.mesh(rod(0.14, 2.6), mat(P.steel, { metal: 0.8, rough: 0.3 }));
  shaft.position.z = -0.35;
  rotor.add(core, shaft);
  const copper = mat(P.copper, { metal: 0.45, rough: 0.4 });
  const ink = mat(P.accent, { glow: 0.3, rough: 0.4 });
  const face = mat(P.surface, { rough: 0.9 });
  const bars = [...Array(BARS).keys()].map((k) => {
    const [x, y] = [R * Math.cos(barAngle(k) * RAD), R * Math.sin(barAngle(k) * RAD)];
    const c = new THREE.Mesh(rod(0.085, 2 * ZF, 16), copper);
    c.position.set(x, y, 0);
    rotor.add(c);
    // 끝의 표시: 점은 앞으로, 가위표는 뒤로. 돌아도 바로 서도록 도체와 따로 둔다
    const mark = new THREE.Group();
    const disc = new THREE.Mesh(rod(0.15, 0.03, 24), face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 28), ink);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), ink);
    dot.position.z = 0.03;
    const cross = new THREE.Group();
    for (const a of [45, -45]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.045, 0.045), ink); bar.rotation.z = a * RAD; bar.position.z = 0.035; cross.add(bar); }
    mark.add(disc, rim, dot, cross);
    const force = kit.arrow(P.force, 0.04, 0.18);
    root.add(mark, force);
    return { k, mark, dot, cross, force };
  });
  root.add(rotor);
  // 중성축: 전류의 방향이 바뀌는 선
  for (const s of [1, -1]) root.add(kit.tube([V(0, s * 1.32, ZF), V(0, s * 1.95, ZF)], 0.018, mat(P.muted), false, 4));
  // 합한 토크: 축 둘레의 굽은 화살표. 크기는 휜 각, 방향은 화살촉
  const arcMat = mat(P.force, { glow: 0.25 });
  const arcs = [1, -1].map((dir) => [...Array(LEVELS).keys()].map((i) => {
    const half = ((i + 1) / LEVELS) * 125 * RAD;
    const pts = arcPoints(0.56, Math.PI / 2 - dir * half, Math.PI / 2 + dir * half).map((q) => V(q.x, q.y, ZF + 0.06));
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 16), arcMat);
    const end = pts[pts.length - 1], way = end.clone().sub(pts[pts.length - 2]).normalize();
    head.position.copy(end).addScaledVector(way, 0.1);
    head.quaternion.setFromUnitVectors(V(0, 1, 0), way);
    g.add(kit.tube(pts, 0.05, arcMat, false, 48), head);
    root.add(g);
    return g;
  }));

  return {
    view: { az: 16, el: 14, dist: 10.4, target: [0, 0, 0] },
    object: root,
    labels: [
      { text: 'N', at: [-2.3, 0, 0.3], color: '--pole-n', facing: [-1, 0, 1], show: (p) => p.field > 0 },
      { text: 'S', at: [2.3, 0, 0.3], color: '--pole-s', facing: [1, 0, 1], show: (p) => p.field > 0 },
      { text: 'S', at: [-2.3, 0, 0.3], color: '--pole-s', facing: [-1, 0, 1], show: (p) => p.field < 0 },
      { text: 'N', at: [2.3, 0, 0.3], color: '--pole-n', facing: [1, 0, 1], show: (p) => p.field < 0 },
      { text: '중성축', at: [0, 1.95, ZF], off: [0, -12], color: '--muted' },
      { text: '합한 토크', at: [0, -0.72, ZF + 0.06], color: '--force', facing: [0, 0, 1], show: (p) => !p.one },
    ],
    update(t, p) {
      const phi = turned(t, p);
      rotor.rotation.z = phi * RAD;
      for (const s of poles) s.m.material = s.side * p.field < 0 ? north : south;
      // 자속은 N극에서 전기자로, 전기자에서 S극으로
      for (const { deg, a } of flux) {
        const [c, s] = [Math.cos(deg * RAD), Math.sin(deg * RAD)];
        const out = (c > 0 ? 1 : -1) * p.field;
        const from = out > 0 ? 1.27 : 1.64;
        a.set3([from * c, from * s, -0.15], [out * c, out * s, 0], 0.37);
      }
      for (const b of bars) {
        const th = barAngle(b.k) + phi;
        const [c, s] = [Math.cos(th * RAD), Math.sin(th * RAD)];
        b.mark.position.set(R * c, R * s, ZF + 0.02);
        const i = barCurrent(b.k, phi, p);
        b.dot.visible = i > 0;
        b.cross.visible = i < 0;
        const f = barForce(b.k, phi, p);
        const show = (!p.one || b.k === 0 || b.k === BARS / 2) && Math.abs(f) > 0.12;
        b.force.visible = show;
        if (show) {
          const way = Math.sign(f);
          // 도체의 바깥쪽에서 둘레를 따라. 길이는 힘의 크기
          b.force.set3([1.4 * c, 1.4 * s, ZF], [-s * way, c * way, 0], 0.54 * Math.abs(f));
        }
      }
      const T = netTorque(phi, p);
      const level = Math.round(Math.min(1, Math.abs(T)) * LEVELS) - 1;
      arcs.forEach((set, d) => set.forEach((g, i) => { g.visible = i === level && (d === 0 ? T > 0 : T < 0); }));
    },
  };
};
export default motorForce;

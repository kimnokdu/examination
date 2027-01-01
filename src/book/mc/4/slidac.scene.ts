import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { TURNS, turnAngle } from './special.math';

export interface SlidacParams { /** 2차 전압 ÷ 1차 전압 */ v: number }

const R = 1.3;
const WIRE = 0.44;
/** 앞(z+)에서 왼쪽으로 돌아가며 잰 각의 자리 */
const on = (a: number, r: number, y: number) => V(-r * Math.sin(a), y, r * Math.cos(a));

/** 슬라이닥: 고리 철심에 감은 권선 하나와 그 위를 미끄러지는 브러시. y 가 위 */
export default function slidac(k: Kit): Scene3D<SlidacParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.5 });
  const copper = k.mat(P.copper, { metal: 0.5, rough: 0.35 });
  const series = k.mat(P.accent, { metal: 0.2, rough: 0.4 });
  const wire = k.mat(P.muted, { rough: 0.5 });
  const dark = k.mat(P.iron, { rough: 0.6 });

  g.add(new THREE.Mesh(new THREE.TorusGeometry(R, 0.37, 24, 72).rotateX(Math.PI / 2), steel));
  const loop = new THREE.TorusGeometry(WIRE, 0.045, 8, 32);
  const turns = Array.from({ length: TURNS }, (_, i) => {
    const a = turnAngle(i + 0.5);
    const m = new THREE.Mesh(loop, copper);
    m.position.copy(on(a, R, 0));
    m.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    g.add(m);
    return m;
  });
  // 브러시와 축
  const arm = new THREE.Group();
  arm.add(box(0.16, 0.1, R + 0.1, dark, [0, 0.66, (R + 0.1) / 2]), box(0.14, 0.18, 0.2, k.mat(P.b, { rough: 0.5 }), [0, 0.57, R]));
  const shaft = k.mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.75, 24), dark);
  shaft.position.y = 0.05;
  const knob = k.mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.22, 36), dark);
  knob.position.y = 0.98;
  g.add(arm, shaft, knob);

  // 단자 셋: 왼쪽 공통, 가운데 2차, 오른쪽 1차
  const post = (x: number, m: THREE.Material) => { const c = k.mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 24), m); c.position.set(x, -0.72, 2.25); g.add(c); };
  post(-0.95, copper); post(0, k.mat(P.b, { rough: 0.5 })); post(0.95, series);
  const first = on(turnAngle(0), R + WIRE, 0), last = on(turnAngle(TURNS), R + WIRE, 0);
  g.add(struts([
    [first, V(-0.95, -0.72, 2.25)], [last, V(0.95, -0.72, 2.25)],
    [V(0, -0.82, 0), V(0, -0.82, 2.25)],
  ], 0.035, wire), box(3, 0.08, 4.4, k.mat(P.line, { rough: 0.9 }), [0, -0.95, 0.35]));

  const mid = (a: number, b: number) => { const o = new THREE.Object3D(); o.position.copy(on((turnAngle(a) + turnAngle(b)) / 2, R + WIRE, 0.1)); return o; };
  const common = mid(0, 20);
  const rest = mid(20, 40);
  const tip = new THREE.Object3D();
  tip.position.set(0, 0.72, R);
  arm.add(tip);
  g.add(common, rest);
  return {
    view: { az: 16, el: 38, dist: 10.8, target: [0, -0.4, 0.5] },
    object: g,
    labels: [
      { text: '공통 권선', at: common, color: '--m-copper' },
      { text: '직렬 권선', at: rest, color: '--accent', show: (p) => p.v < 0.95 },
      { text: '브러시', at: tip, off: [0, -18] },
      { text: '공통 단자', at: [-0.95, -0.72, 2.25], off: [-10, 25] },
      { text: '2차', at: [0, -0.72, 2.25], off: [0, 25] },
      { text: '1차', at: [0.95, -0.72, 2.25], off: [6, 25] },
    ],
    update(_t, p) {
      const n = Math.round(p.v * TURNS);
      turns.forEach((m, i) => { m.material = i < n ? copper : series; });
      arm.rotation.y = -turnAngle(n);
      common.position.copy(on((turnAngle(0) + turnAngle(n)) / 2, R + WIRE, 0.1));
      rest.position.copy(on((turnAngle(n) + turnAngle(TURNS)) / 2, R + WIRE, 0.1));
    },
  };
}

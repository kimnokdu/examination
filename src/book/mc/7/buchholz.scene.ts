import { rod, THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { buchholz, type Fault, LOW_REST, UP_REST } from './protect.math';

export interface BuchholzParams { fault: Fault; period: number }
const RAD = Math.PI / 180;
/** 계전기 통의 속: 가로 1.8, 세로 -0.85~0.85, 깊이 1.1 */
const [W, H, D] = [1.8, 1.7, 1.1];

/** 부흐홀츠계전기. 왼쪽 아래가 변압기 탱크, 오른쪽 위가 콘서베이터 */
export default function buchholzScene(k: Kit): Scene3D<BuchholzParams> {
  const { P } = k;
  const g = new THREE.Group();
  const paint = k.mat(P.paint, { metal: 0.3, rough: 0.5 });
  const steel = k.mat(P.steel, { metal: 0.6, rough: 0.35 });
  // 탱크 윗부분과 콘서베이터
  g.add(box(1.5, 1.2, 1.9, paint, [-2.35, -1.75, 0], 0.08), box(1.62, 0.1, 2.0, paint, [-2.35, -1.12, 0]));
  const tank = k.mesh(rod(0.55, 2.2, 48), paint); tank.position.set(2.45, 1.35, 0); g.add(tank);
  const pipe = k.mat(P.steel, { metal: 0.5, rough: 0.4, opacity: 0.35, side: THREE.DoubleSide });
  const left = [V(-2.35, -1.1, 0), V(-2.35, -0.55, 0), V(-1.9, -0.32, 0), V(-0.9, -0.3, 0)];
  const right = [V(0.9, -0.3, 0), V(1.7, -0.26, 0), V(2.35, 0.1, 0), V(2.45, 0.85, 0)];
  g.add(k.tube(left, 0.2, pipe, false, 60), k.tube(right, 0.2, pipe, false, 60));
  // 통: 뚜껑과 바닥은 쇠, 옆은 유리
  g.add(box(W + 0.24, 0.12, D + 0.24, paint, [0, H / 2 + 0.06, 0]), box(W + 0.24, 0.12, D + 0.24, paint, [0, -H / 2 - 0.06, 0]));
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) g.add(box(0.09, H, 0.09, paint, [(x * W) / 2, 0, (z * D) / 2], 0.02));
  const oil = new THREE.Mesh(new THREE.BoxGeometry(W - 0.06, 1, D - 0.06), k.mat('#d8a23a', { rough: 0.3, metal: 0, opacity: 0.3, side: THREE.DoubleSide }));
  oil.renderOrder = -1;
  g.add(oil);
  // 부표: 축 둘레로 도는 팔 끝의 공
  const ARM = 0.95;
  const PIVOT = -0.55;
  const float = (z: number, color: string) => {
    const o = new THREE.Group();
    const ball = k.mesh(new THREE.SphereGeometry(0.17, 28, 20), k.mat(color, { rough: 0.4, metal: 0.1 }));
    ball.position.x = ARM;
    const arm = k.mesh(new THREE.CylinderGeometry(0.03, 0.03, ARM, 12).rotateZ(Math.PI / 2), steel); arm.position.x = ARM / 2;
    o.add(ball, arm, k.mesh(rod(0.05, 0.3), steel));
    o.position.set(PIVOT, 0, z);
    g.add(o);
    return o;
  };
  const upper = float(0, P.a);
  const lower = float(-0.3, P.c);
  // 팔의 축은 부표가 떠 있는 높이와 접점이 붙는 높이의 가운데쯤
  const PY_UP = UP_REST - 0.14;
  const PY_LOW = LOW_REST - 0.2;
  upper.position.y = PY_UP; lower.position.y = PY_LOW;
  const tilt = (y: number, py: number) => Math.asin(Math.max(-1, Math.min(1, (y - py) / ARM)));
  // 흐름판: 위쪽 축에 매달려 흐름에 밀린다
  const flap = new THREE.Group(); flap.position.set(0.05, 0.04, 0.26);
  flap.add(box(0.05, 0.6, 0.42, k.mat(P.b, { rough: 0.45, metal: 0.2 }), [0, -0.33, 0], 0.01), k.mesh(rod(0.045, 0.5), steel));
  g.add(flap);
  // 등 두 개
  const [on, off] = [k.mat(P.accent, { glow: 0.9 }), k.mat(P.muted, { rough: 0.8 })];
  const lamp = (x: number) => { const m = k.mesh(new THREE.SphereGeometry(0.13, 24, 16), off); m.position.set(x, H / 2 + 0.24, 0.2); g.add(m); return m; };
  const [alarm, trip] = [lamp(-0.5), lamp(0.5)];
  const gas = k.mat(P.surface, { rough: 0.2, metal: 0, glow: 0.25 });
  const bubbles = new Beads([...left, V(-0.65, -0.1, 0.1), V(-0.45, 0.3, 0.1)], gas, { n: 12, r: 0.055 });
  const surge = new Beads([...left, V(-0.3, -0.3, 0.26), V(0.4, -0.3, 0.26), ...right], k.mat(P.accent, { rough: 0.4, glow: 0.3 }), { n: 22, r: 0.075 });
  const arrow = k.arrow(P.accent, 0.05, 0.24);
  g.add(bubbles, surge, arrow);
  return {
    view: { az: 20, el: 12, dist: 12.2, target: [0, -0.1, 0] }, object: g,
    labels: [
      { text: '변압기 탱크', at: [-2.35, -1.75, 0.96] },
      { text: '콘서베이터', at: [2.45, 1.35, 1.12] },
      { text: '경보', at: alarm, off: [0, -20] },
      { text: '트립', at: trip, off: [0, -20] },
    ],
    update(t, p) {
      const s = buchholz(p.fault, (t % p.period) / p.period);
      const bottom = -H / 2;
      oil.scale.y = s.level - bottom; oil.position.y = (s.level + bottom) / 2;
      upper.rotation.z = tilt(s.upper, PY_UP);
      lower.rotation.z = tilt(s.lower, PY_LOW);
      flap.rotation.z = s.flap * RAD;
      alarm.material = s.alarm ? on : off;
      trip.material = s.trip ? on : off;
      const q = (t % p.period) / p.period;
      bubbles.visible = p.fault === 'gas' && q < 0.85;
      bubbles.move(t * 0.45);
      surge.visible = s.flow > 0.05;
      surge.move(t * 0.8);
      arrow.set3([-1.98, 0.22, 0.1], [1, 0, 0], s.flow > 0.05 ? 0.75 : 0);
    },
  };
}

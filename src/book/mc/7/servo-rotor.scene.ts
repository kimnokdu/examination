import { extrude, rod, slottedDisc, THREE, type Kit } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { lengthOf, servoAngle } from './servo.math';

export interface ServoParams { d: number }
const RAD = Math.PI / 180;
/** 지름 1을 그림의 반지름으로 */
const R = 0.72;
/** 길이 1을 그림의 길이로 */
const UNIT = 0.95;

/** 토크가 같은 두 회전자. 축은 x, 오른쪽 끝의 바늘이 돈 각을 보인다 */
export default function servoRotor(k: Kit): Scene3D<ServoParams> {
  const { P } = k;
  const g = new THREE.Group();
  const shaftM = k.mat(P.steel, { metal: 0.9, rough: 0.25 });
  const make = (y: number, color: string) => {
    const unit = new THREE.Group(); unit.position.y = y;
    const spin = new THREE.Group(); spin.rotation.y = Math.PI / 2; unit.add(spin);
    const iron = k.mat(P.iron, { metal: 0.4, rough: 0.55 });
    const core = new THREE.Mesh(extrude(slottedDisc({ r: R, rSlot: R * 0.84, n: 16, width: 0.16, rHole: 0 }), UNIT), [iron, k.laminated(P.iron, 20)]);
    const shaft = k.mesh(rod(0.11, 4.3), shaftM);
    const dot = k.mat(color, { glow: 0.4, rough: 0.5 });
    const needle = box(0.16, 0.66, 0.1, dot, [0, 0.33, 2.2]);
    const hub = k.mesh(rod(0.17, 0.14), dot); hub.position.z = 2.2;
    // 철심에도 같은 쪽에 띠를 그어 도는 것이 보인다
    const stripe = box(0.16, 0.05, UNIT + 0.005, dot, [0, R, 0]);
    spin.add(core, shaft, needle, hub, stripe);
    for (const x of [-1.95, 1.85]) unit.add(box(0.14, 0.5, 0.4, k.mat(P.paint, { metal: 0.3, rough: 0.5 }), [x, -0.06, 0]));
    g.add(unit);
    return { spin, core, stripe };
  };
  const base = make(1.1, P.a);
  const mine = make(-1.1, P.accent);
  return {
    view: { az: 38, el: 16, dist: 10.8, target: [0.1, 0, 0] }, object: g,
    labels: [
      { text: '기준 회전자', at: [-0.5, 2.15, 0], color: '--ph-a' },
      { text: '지름을 바꾼 회전자', at: [-0.5, -2.1, 0], color: '--accent', off: [6, 28] },
    ],
    update(t, p) {
      // 위에서 밑변까지: 바늘은 위(0°)에서 시작한다. 오른쪽 끝에서 보아 반시계가 +
      base.spin.rotation.set(0, Math.PI / 2, 0); base.spin.rotateZ(servoAngle(t, 1) * RAD);
      mine.spin.rotation.set(0, Math.PI / 2, 0); mine.spin.rotateZ(servoAngle(t, p.d) * RAD);
      mine.core.scale.set(p.d, p.d, lengthOf(p.d));
      mine.stripe.scale.z = lengthOf(p.d); mine.stripe.position.y = R * p.d;
    },
  };
}

import { THREE, V } from '../../../stage/kit';
import { heads, helix, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { pathField } from '../5/current.math';
import { C1, C2, rings, WIRE } from './mutual.math';

export interface CoupleParams {
  /** 두 코일 가운데 사이의 거리(눈금, 1 은 5 cm) */
  d: number;
  /** 코일 2 의 축이 기운 각 */
  deg: number;
}

const coupleCoils: SceneFactory<CoupleParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const other = mat(P.steel, { metal: 0.6, rough: 0.35 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  const line = mat(P.b, { rough: 0.5, glow: 0.2 });
  // 감긴 방향은 셈의 고리와 같다: +x 를 엄지로 세우면 네 손가락이 감는 쪽
  // 부품의 감김은 거꾸로라 점의 차례를 뒤집는다
  const winding = (c: typeof C1) => helix({ r: c.radius, len: c.len, turns: c.turns }).reverse();
  const wire = winding(C1);
  root.add(kit.tube(wire, WIRE, copper, false, wire.length * 2), heads(wire, flow, [0.15, 0.55, 0.95], 0.24));
  const two = new THREE.Group();
  const second = winding(C2);
  two.add(kit.tube(second, WIRE, other, false, second.length * 2));
  // 코일 2 의 +축: 이 화살표 쪽으로 지나는 자속을 +로 센다
  // 가는 대는 코일 1의 감긴 도선 사이로 빠져나가고(가운데에서 0.08 비켜), 촉은 코일 1 밖에 둔다. 어느 장면에서나 길이가 같다
  two.add(kit.tube([V(0, 0.08, 0), V(1.2, 0.08, 0)], 0.025, other, false, 2), heads([V(1, 0.08, 0), V(1.6, 0.08, 0)], other, [0.5], 0.32));
  two.add(kit.mesh(new THREE.CircleGeometry(C2.radius - 0.02, 48).rotateY(Math.PI / 2), mat(P.b, { opacity: 0.16, side: THREE.DoubleSide })));
  root.add(two);

  const loops = rings(C1);
  const field = (p: THREE.Vector3, out: THREE.Vector3) => {
    let [x, y, z] = [0, 0, 0];
    for (const l of loops) { const b = pathField(1, l, [p.x, p.y, p.z]); x += b[0]; y += b[1]; z += b[2]; }
    return out.set(x, y, z);
  };
  for (const h of [0.3, 0.62]) {
    const right = trace(field, V(0, h, 0), { step: 0.07, bound: 2.7, max: 120 });
    const all = [...right.slice(1).map((p) => V(-p.x, p.y, p.z)).reverse(), ...right];
    for (let k = 0; k < 4; k++) {
      const l = all.map((p) => p.clone().applyAxisAngle(V(1, 0, 0), (k * Math.PI) / 2 + (h > 0.4 ? Math.PI / 4 : 0)));
      root.add(kit.tube(l, 0.012, line, false, 100), heads(l, line, [0.12, 0.5, 0.88], 0.15));
    }
  }

  return {
    view: { az: 14, el: 22, dist: 11.2, target: [0.75, 0, 0] },
    object: root,
    labels: [],
    update(_t, p) {
      two.position.x = p.d;
      two.rotation.z = (p.deg * Math.PI) / 180;
    },
  };
};
export default coupleCoils;

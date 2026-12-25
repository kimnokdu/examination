import { THREE, V } from '../../../stage/kit';
import { box, ring } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { angleAt, SPIN, spinCoil } from './motional.math';

export interface SpinCoilParams { /** 시계 한 바퀴에 도는 횟수 */ speed: number }
/** 기전력 화살표가 가장 길 때 */
const EMF = 0.75;
/** 속도 화살표의 길이(두 배 속도이면 두 배) */
const LONG = 0.5;

const TINY = 0.04;
/** 한 변의 기전력을 화살표의 길이로 */
const sideEmf = (t: number, speed: number) => (EMF * speed * spinCoil(angleAt(t, speed)).emfOfSide) / (SPIN.half * SPIN.len);

const coil: SceneFactory<SpinCoilParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const [w, h] = [SPIN.half, SPIN.len / 2];
  root.add(box(0.5, 1.7, 1.6, mat(P.north, { rough: 0.4 }), [-2.05, 0, 0]), box(0.5, 1.7, 1.6, mat(P.south, { rough: 0.4 }), [2.05, 0, 0]));
  for (const y of [-0.55, 0.55]) for (const z of [-0.6, 0.6]) root.add(kit.arrow(P.b, 0.02, 0.15).set3([-1.75, y, z], [1, 0, 0], 3.5));

  // 도는 부분: 면의 수직 방향이 +x 일 때의 모습으로 짓고 z 축으로 돌린다
  const turn = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const bar = (a: THREE.Vector3, b: THREE.Vector3) => kit.tube([a, b], 0.05, copper, false, 2);
  // 위 변의 끝은 앞 고리에, 아래 변의 끝은 더 작은 뒤 고리에 닿는다
  const [upper, lower] = [0.24, 0.08];
  turn.add(bar(V(0, w, -h), V(0, w, h)), bar(V(0, -w, -h), V(0, -w, h)), bar(V(0, w, -h), V(0, -w, -h)), bar(V(0, w, h), V(0, upper, h)), bar(V(0, -w, h), V(0, -lower, h)));
  // 두 끝은 따로 떨어진 미끄럼 고리에 잇는다
  const brass = mat('#d4a72c', { metal: 0.7, rough: 0.35 });
  for (const [z, y] of [[h + 0.3, upper], [h + 0.62, -lower]] as const) {
    const r = ring(Math.abs(y), brass, 0.05);
    r.rotation.x = Math.PI / 2;
    r.position.z = z;
    turn.add(r, bar(V(0, y, h), V(0, y, z)));
  }
  // 두 변의 기전력. 변 바로 바깥에 나란히 띄우고 길이가 크기다
  const emfs = [1, -1].map((d) => { const a = kit.arrow(P.accent, 0.045, 0.22); turn.add(a); return { a, d }; });
  root.add(turn);
  const normal = kit.arrow(P.text, 0.03, 0.18);
  const speeds = [kit.arrow(P.c, 0.04, 0.2), kit.arrow(P.c, 0.04, 0.2)];
  root.add(normal, ...speeds);
  const [tagV, tagE] = [new THREE.Object3D(), new THREE.Object3D()];
  root.add(tagV, tagE);
  return {
    view: { az: 40, el: 22, dist: 10.4 },
    object: root,
    labels: [
      { text: 'N', at: [-2.05, 1.05, 0], color: '--pole-n' },
      { text: 'S', at: [2.05, 1.05, 0], color: '--pole-s' },
      // 두 변 가운데 하나에만 단다
      { text: 'v', at: tagV, color: '--ph-c' },
      { text: (t, p) => (Math.abs(sideEmf(t, p.speed)) > TINY ? 'e' : 'e = 0'), at: tagE, color: '--flow' },
    ],
    update(t, p) {
      const a = angleAt(t, p.speed);
      const s = spinCoil(a);
      turn.rotation.z = a;
      const n = V(...s.normal);
      const at = V(...s.side);
      const v = V(...s.v);
      normal.set3([0, 0, 0], n, 1.05);
      const len = LONG * p.speed;
      speeds.forEach((q, i) => { const d = i ? -1 : 1; q.set3(at.clone().multiplyScalar(d).add(V(0, 0, h * 0.8)), v.clone().multiplyScalar(d), len); });
      tagV.position.copy(at).addScaledVector(v.normalize(), len + 0.25).setZ(h * 0.8);
      tagE.position.copy(at).multiplyScalar((w + 0.45) / w).setZ(-0.25);
      const e = sideEmf(t, p.speed);
      for (const { a: arrow, d } of emfs) { arrow.set3([0, d * (w + 0.16), (-d * e) / 2], [0, 0, d], e); arrow.visible = Math.abs(e) > TINY; }
    },
  };
};
export default coil;

import { THREE, V } from '../../../stage/kit';
import { charge } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { along, BALL, chargeAt, crossings, CUP, directions, RAYS, type Shape } from './gauss-bag.math';

export interface BagParams {
  shape: Shape;
  /** 전하를 가운데에서 왼쪽으로 옮긴 거리 */
  s: number;
  /** 가느다란 원뿔(입체각)을 보인다. 전하가 가운데에 있을 때만 */
  cone: boolean;
}

const FAR = 2.7;
/** 원뿔의 축과 반각 */
const AXIS = V(0.8, 0.45, 0.4).normalize();
const HALF = 0.36;

const gaussBag: SceneFactory<BagParams> = (kit) => {
  const { P, mat, mesh } = kit;
  const root = new THREE.Group();

  const skin = (geo: THREE.BufferGeometry) => {
    const m = mesh(geo, mat(P.accent, { opacity: 0.13, rough: 0.8, side: THREE.DoubleSide }));
    root.add(m);
    return m;
  };
  // 컵의 단면(반지름, 높이): 바깥 호를 올라가 입의 테를 지나 안쪽 호로 내려온다
  const arc = (r: number, from: number, to: number) => Array.from({ length: 33 }, (_, i) => { const a = from + ((to - from) * i) / 32; return new THREE.Vector2(r * Math.sin(a), r * Math.cos(a)); });
  const skins = {
    ball: skin(new THREE.SphereGeometry(BALL, 64, 48)),
    cup: skin(new THREE.LatheGeometry([...arc(CUP.outer, Math.PI, CUP.mouth), ...arc(CUP.inner, CUP.mouth, Math.PI)], 72)),
  };
  // 컵의 모양이 보이게 입의 테 두 개를 긋는다
  const rims = [CUP.inner, CUP.outer].map((r) => {
    const m = mesh(new THREE.TorusGeometry(r * Math.sin(CUP.mouth), 0.018, 8, 80).rotateX(Math.PI / 2), mat(P.accent, { rough: 0.6 }));
    m.position.y = r * Math.cos(CUP.mouth);
    root.add(m);
    return m;
  });

  const q = charge(kit, 1, 0.17);
  root.add(q);

  const many = (geo: THREE.BufferGeometry, color: string, n: number, glow = 0.3) => {
    const m = new THREE.InstancedMesh(geo, mat(color, { rough: 0.5, glow }), n);
    m.frustumCulled = false;
    root.add(m);
    return m;
  };
  const rays = many(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), P.muted, RAYS);
  const tips = many(new THREE.ConeGeometry(0.04, 0.13, 10), P.muted, RAYS);
  const outs = many(new THREE.SphereGeometry(0.052, 14, 10), P.a, RAYS * 2, 0.55);
  const ins = many(new THREE.SphereGeometry(0.066, 14, 10), P.accent, RAYS * 2, 0.45);

  const cone = new THREE.Group();
  const turn = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), AXIS);
  for (const r of [BALL / 2, BALL]) {
    const cap = mesh(new THREE.SphereGeometry(r, 32, 8, 0, 2 * Math.PI, 0, HALF), mat(P.c, { opacity: r < BALL ? 0.85 : 0.6, rough: 0.6, glow: 0.4, side: THREE.DoubleSide }));
    cap.quaternion.copy(turn);
    cone.add(cap);
  }
  const wall = new THREE.ConeGeometry(BALL * Math.sin(HALF), BALL * Math.cos(HALF), 40, 1, true).rotateX(Math.PI).translate(0, (BALL * Math.cos(HALF)) / 2, 0);
  const side = mesh(wall, mat(P.c, { opacity: 0.2, rough: 0.8, side: THREE.DoubleSide }));
  side.quaternion.copy(turn);
  cone.add(side);
  root.add(cone);

  const dirs = directions(RAYS);
  const UP = V(0, 1, 0);
  const [m4, rot, zero] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Matrix4().makeScale(0, 0, 0)];
  let key = '';

  const lay = (shape: Shape, s: number) => {
    const from = chargeAt(s);
    const o = V(...from);
    let [a, b] = [0, 0];
    dirs.forEach((d, i) => {
      const dir = V(...d);
      // 반지름 FAR 인 공을 벗어나는 데까지 긋는다
      const od = o.dot(dir);
      const len = -od + Math.sqrt(Math.max(0, od * od + FAR * FAR - o.lengthSq()));
      rot.setFromUnitVectors(UP, dir);
      if (len < 0.15) { rays.setMatrixAt(i, zero); tips.setMatrixAt(i, zero); } else {
        rays.setMatrixAt(i, m4.compose(o.clone().addScaledVector(dir, len / 2), rot, V(1, len, 1)));
        tips.setMatrixAt(i, m4.compose(o.clone().addScaledVector(dir, len), rot, V(1, 1, 1)));
      }
      for (const c of crossings(shape, from, d)) {
        const at = m4.makeTranslation(...(along(from, d, c.t) as [number, number, number]));
        if (c.out) outs.setMatrixAt(a++, at); else ins.setMatrixAt(b++, at);
      }
    });
    outs.count = a; ins.count = b;
    for (const m of [rays, tips, outs, ins]) m.instanceMatrix.needsUpdate = true;
    q.position.copy(o);
  };

  return {
    view: { az: 8, el: 14, dist: 11.4 },
    object: root,
    update(_, p) {
      skins.ball.visible = p.shape === 'ball';
      skins.cup.visible = p.shape === 'cup';
      for (const m of rims) m.visible = p.shape === 'cup';
      cone.visible = p.cone && p.s === 0 && p.shape === 'ball';
      const next = `${p.shape} ${p.s}`;
      if (next !== key) { key = next; lay(p.shape, p.s); }
    },
    labels: [
      { text: 'r', at: AXIS.clone().multiplyScalar(BALL / 2 + 0.05).toArray() as [number, number, number], show: (p) => p.cone && p.s === 0 && p.shape === 'ball' },
      { text: '2r', at: AXIS.clone().multiplyScalar(BALL + 0.2).toArray() as [number, number, number], show: (p) => p.cone && p.s === 0 && p.shape === 'ball' },
      { text: '닫힌 면 S', at: [1.1, -1.6, 0.3] },
    ],
  };
};
export default gaussBag;

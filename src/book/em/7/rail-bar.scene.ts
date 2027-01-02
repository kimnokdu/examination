import { THREE, V } from '../../../stage/kit';
import { box, charge, heads, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { endWithPlus, RAIL, railState, RAIL_TOP } from './motional.math';

export interface RailBarParams {
  /** 자계가 위(1), 아래(−1) */
  up: 1 | -1;
  closed: boolean;
  /** 막대가 받는 힘을 보인다 */
  push: boolean;
}
/** 화살표가 가장 길 때 */
export const LONG = 1.1;
const TINY = 0.04;
/** 막대 끝의 이름. 전하가 쌓인 때에는 부호를 함께 적는다(먼 쪽 전하의 부호는 막대에 가려 읽기 어렵다) */
const endName = (end: '가' | '나', t: number, p: RailBarParams) => {
  const { emf } = railState(t, p.up, p.closed);
  if (p.closed || Math.abs(emf / RAIL_TOP.i) <= TINY) return end;
  return `${end} ${endWithPlus(emf) === end ? '+' : '−'}`;
};

const railBar: SceneFactory<RailBarParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const { left, right, half } = RAIL;
  const steel = mat(P.steel, { metal: 0.6, rough: 0.4 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  for (const z of [-half, half]) root.add(box(right - left, 0.08, 0.1, steel, [(left + right) / 2, 0, z]));
  // 왼쪽 끝을 잇는 저항. 끊은 때에는 저항을 뺀다
  const load = new THREE.Group();
  load.add(box(0.07, 0.07, 2 * half, steel, [left, 0, 0]), box(0.24, 0.24, 0.8, mat(P.paint, { rough: 0.6 }), [left, 0, 0]));
  root.add(load);

  const swept = veil(kit, new THREE.PlaneGeometry(1, 2 * half).rotateX(-Math.PI / 2), P.b, 0.16);
  root.add(swept);
  const fields = [-1.4, 0, 1.4].flatMap((x) => [-0.45, 0.45].map((z) => ({ x, z, a: kit.arrow(P.b, 0.024, 0.17) })));
  root.add(...fields.map((f) => f.a));

  const rod = new THREE.Group();
  const stick = kit.mesh(new THREE.CylinderGeometry(0.08, 0.08, 2 * half + 0.5, 24).rotateX(Math.PI / 2), mat(P.copper, { metal: 0.7, rough: 0.35 }));
  stick.position.y = 0.12;
  const [plus, minus] = [charge(kit, 1, 0.17), charge(kit, -1, 0.17)];
  rod.add(stick, plus, minus);
  root.add(rod);
  const go = kit.arrow(P.c, 0.05, 0.24);
  const push = kit.arrow(P.force, 0.06, 0.26);
  const along = kit.arrow(P.accent, 0.045, 0.22);
  root.add(go, push, along);

  // 레일과 저항에 흐르는 쪽: 막대의 전류가 앞(+z)이면 앞 레일은 왼쪽, 저항은 뒤쪽, 뒤 레일은 오른쪽
  const way = (s: 1 | -1) => {
    const g = new THREE.Group();
    const y = 0.13;
    for (const [at, d] of [[V(left + 0.55, y, half), V(-1, 0, 0)], [V(left, 0.22, 0), V(0, 0, -1)], [V(left + 0.55, y, -half), V(1, 0, 0)]] as const) {
      const e = d.clone().multiplyScalar(0.2 * s);
      g.add(heads([at.clone().sub(e), at.clone().add(e)], flow, [0.5], 0.3));
    }
    return g;
  };
  const [front, back] = [way(1), way(-1)];
  root.add(front, back);
  const [tagV, tagF, tagGa, tagNa] = Array.from({ length: 4 }, () => new THREE.Object3D());
  root.add(tagV, tagF, tagGa, tagNa);

  return {
    view: { az: -28, el: 32, dist: 10.4, target: [0, 0, 0] },
    object: root,
    labels: [
      { text: '자속밀도 B', at: [1.2, 1.35, -0.45], color: '--ph-b', off: [0, -14] },
      { text: '속도 v', at: tagV, color: '--ph-c' },
      { text: '힘 F', at: tagF, color: '--force', show: (p) => p.push && p.closed },
      // 돌려도 제자리에 남도록 픽셀로 비키지 않고 물체의 바깥쪽에 자리를 잡는다
      { text: (t, p) => endName('가', t, p), at: tagGa },
      { text: (t, p) => endName('나', t, p), at: tagNa },
      { text: '전류 I', at: [left - 0.3, 0, half + 0.6], color: '--flow', show: (p) => p.closed },
      { text: '저항 R', at: [left - 0.7, 0.1, 0], show: (p) => p.closed },
      { text: '저항을 뺀 자리', at: [left - 0.5, 0, 0], show: (p) => !p.closed },
    ],
    update(t, p) {
      const s = railState(t, p.up, p.closed);
      rod.position.x = s.x;
      load.visible = p.closed;
      swept.scale.x = s.x - left;
      swept.position.set((s.x + left) / 2, 0, 0);
      for (const f of fields) f.a.set3([f.x, -0.75 * p.up, f.z], [0, p.up, 0], 1.6);
      const e = s.emf / RAIL_TOP.i;
      // 끊었을 때만 양 끝에 전하가 쌓인 모습을 보인다. 크기는 기전력을 따른다
      const pile = !p.closed && Math.abs(e) > TINY;
      for (const [c, sign] of [[plus, 1], [minus, -1]] as const) {
        c.visible = pile;
        c.position.set(0, 0.12, sign * Math.sign(e || 1) * (half + 0.32));
        c.scale.setScalar(0.45 + 0.55 * Math.abs(e));
      }
      front.visible = p.closed && s.i / RAIL_TOP.i > TINY;
      back.visible = p.closed && s.i / RAIL_TOP.i < -TINY;
      const show = (a: typeof go, from: [number, number, number], dir: [number, number, number], len: number) => { a.set3(from, dir, len); a.visible = Math.abs(len) > TINY * LONG; };
      const vLen = (LONG * s.v) / RAIL_TOP.v;
      const fLen = (LONG * s.force) / RAIL_TOP.force;
      show(go, [s.x, 0.32, -0.3], [1, 0, 0], vLen);
      show(push, [s.x, 0.32, 0.3], [1, 0, 0], p.push ? fLen : 0);
      show(along, [s.x, 0.26, -LONG * 0.5 * e], [0, 0, 1], p.closed ? LONG * e : 0);
      // 두 이름을 화살표의 서로 다른 옆(나 쪽, 가 쪽)에 두어 어느 쪽에서 보아도 촉을 덮거나 겹치지 않게 한다
      tagV.position.set(s.x + 0.75 * vLen, 0.42, -1.45);
      tagF.position.set(s.x + 0.75 * fLen, 0.42, 1.45);
      // 전하가 쌓인 때에는 부호를 덮지 않게 전하의 위에 둔다
      const [end, y] = p.closed ? [half + 0.5, 0.12] : [half + 0.32, 0.87];
      tagGa.position.set(s.x, y, end);
      tagNa.position.set(s.x, y, -end);
    },
  };
};
export default railBar;

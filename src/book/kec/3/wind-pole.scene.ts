import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { guy, LINE, loads, shown, type Dir, type Kind } from './support.math';

export interface WindParams {
  kind: Kind;
  dir: Dir;
  /** 전주에서 지지선 밑동까지 [m] */
  dist: number;
}

/** 1 m 의 길이 */
const S = 0.4;
/** 1 N 의 화살표 길이 */
const F = 1 / 2400;
const TOP = LINE.height * S;
const HG = LINE.guyHeight * S;
const ARM = 0.6;
const WIRE_X = [-0.56, 0, 0.56];
const HALF = 1.4; // 그림에 보이는 전선의 반 길이

export default function windPole(k: Kit): Scene3D<WindParams> {
  const { P } = k;
  const g = new THREE.Group();
  const soil = k.mat(P.iron, { opacity: 0.14, rough: 1, metal: 0, side: THREE.DoubleSide });
  const concrete = k.mat(P.iron, { rough: 0.85, metal: 0.1 });
  // 땅: 속이 비치는 덩어리와 지표면
  g.add(box(6.4, 1.1, 6.4, soil, [0, -0.57, 0], 0));
  g.add(box(6.4, 0.02, 6.4, k.mat(P.muted, { opacity: 0.22 }), [0, -0.01, 0], 0));

  // 전주: 지표 아래 2 m 까지
  const depth = LINE.buried * S;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, TOP + depth, 20), concrete);
  pole.position.y = (TOP - depth) / 2;
  g.add(pole);
  // 완금과 애자, 전선
  g.add(box(ARM * 2 + 0.1, 0.07, 0.1, k.mat(P.steel, { metal: 0.6 }), [0, TOP - 0.02, 0], 0));
  const porcelain = k.mat(P.paint, { rough: 0.35 });
  const wireMat = k.mat(P.copper, { metal: 0.7, rough: 0.35 });
  const iceMat = k.mat(P.alu, { rough: 0.3, opacity: 0.6 });
  const wires: THREE.Mesh[] = [];
  const ices: THREE.Mesh[] = [];
  for (const x of WIRE_X) {
    const ins = turned([[0.001, 0], [0.06, 0.02], [0.03, 0.06], [0.07, 0.09], [0.02, 0.13], [0.001, 0.14]], porcelain, 16);
    ins.position.set(x, TOP + 0.02, 0);
    g.add(ins);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, HALF * 2, 10).rotateX(Math.PI / 2), wireMat);
    w.position.set(x, TOP + 0.17, 0);
    const ice = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, HALF * 2, 12).rotateX(Math.PI / 2), iceMat);
    ice.position.copy(w.position);
    g.add(w, ice);
    wires.push(w);
    ices.push(ice);
  }

  // 지지선과 밑동: 길이 1 인 막대를 늘이고 돌려 놓는다
  const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 1, 8), k.mat(P.text, { metal: 0.5 }));
  const anchor = box(0.3, 0.1, 0.3, k.mat(P.muted), [0, -0.08, 0]);
  g.add(stay, anchor);

  const force = (r: number) => k.arrow(P.force, r, 0.11);
  const poleF = force(0.035);
  const wireF = WIRE_X.map(() => force(0.02));
  const insF = force(0.016);
  const armF = force(0.02);
  const guyF = force(0.04);
  g.add(poleF, ...wireF, insF, armF, guyF);

  // 바람의 방향만 나타내는 화살표 둘(길이는 크기가 아니다)
  const wind = [k.arrow(P.muted, 0.025, 0.18), k.arrow(P.muted, 0.025, 0.18)];
  g.add(...wind);
  // 묻힌 깊이의 치수선
  const tick = k.mat(P.accent);
  const x = 0.35;
  g.add(struts([[V(x, 0, 0), V(x, -depth, 0)], [V(x - 0.08, 0, 0), V(x + 0.08, 0, 0)], [V(x - 0.08, -depth, 0), V(x + 0.08, -depth, 0)]], 0.012, tick, 6));

  const poleAt = V(0, TOP / 2, 0);
  const tag = { pole: V(0, 0, 0), wire: V(0, 0, 0), guy: V(0, 0, 0), ins: V(0, 0, 0), arm: V(0, 0, 0), anchor: V(0, 0, 0), wind: V(0, 0, 0) };
  const at = (v: THREE.Vector3) => { const o = new THREE.Object3D(); o.position.copy(v); g.add(o); return o; };
  const marks = { pole: at(tag.pole), wire: at(tag.wire), guy: at(tag.guy), ins: at(tag.ins), arm: at(tag.arm), anchor: at(tag.anchor), wind: at(tag.wind) };

  return {
    view: { az: 24, el: 13, dist: 14, target: [0, 1.95, 0] },
    object: g,
    update(_t, p) {
      // 바람이 불어 가는 방향. 지지선은 바람이 불어오는 쪽에 둔다
      const u = p.dir === 'across' ? V(1, 0, 0) : V(0, 0, -1);
      const l = loads(p.kind, p.dir);
      const G = guy(l.moment, p.dist);
      const foot = u.clone().multiplyScalar(-p.dist * S);
      const head = V(0, HG, 0);
      const along = foot.clone().sub(head);
      stay.scale.y = along.length();
      stay.position.copy(head).addScaledVector(along, 0.5);
      stay.quaternion.setFromUnitVectors(V(0, 1, 0), along.clone().normalize());
      anchor.position.set(foot.x, -0.08, foot.z);

      // 힘의 화살표는 물체의 바람맞이 뒤쪽 겉에서 시작해 바람이 부는 쪽으로 뻗는다
      poleF.set3(poleAt.clone().addScaledVector(u, 0.09), u, l.pole * F);
      wireF.forEach((a, i) => a.set3([WIRE_X[i] + u.x * 0.04, TOP + 0.17, u.z * 0.04], u, l.wire * F));
      const zs = p.dir === 'across' ? 0.9 : 0;
      wireF.forEach((a) => { a.position.z += zs; });
      insF.set3([p.dir === 'across' ? WIRE_X[2] + 0.08 : 0, TOP + 0.09, p.dir === 'across' ? -0.7 : -0.12], u, l.insulators * F);
      armF.set3([-ARM, TOP - 0.02, -0.06], u, l.arm * F);
      guyF.set3(head, along, G.tension * F);
      for (const [i, w] of wires.entries()) { ices[i].visible = p.kind === 'B'; w.visible = true; }

      wind[0].set3(u.clone().multiplyScalar(-2.9).add(V(0, 2.5, 0.4)), u, 0.8);
      wind[1].set3(u.clone().multiplyScalar(-2.9).add(V(0, 3.0, -0.4)), u, 0.8);

      // 이름표는 화살촉 너머에 둔다(돌려도 자기 화살표를 따라간다)
      marks.pole.position.copy(poleAt).addScaledVector(u, 0.09 + l.pole * F + 0.45);
      marks.wire.position.set(WIRE_X[2], TOP + 0.17, zs).addScaledVector(u, 0.04 + l.wire * F + 0.3).y += 0.22;
      marks.ins.position.set(p.dir === 'across' ? WIRE_X[2] + 0.08 : 0, TOP - 0.3, p.dir === 'across' ? -0.7 : -0.12).addScaledVector(u, l.insulators * F + 0.3);
      marks.arm.position.set(-ARM - 0.2, TOP + 0.35, -0.06 - l.arm * F);
      marks.guy.position.copy(head).addScaledVector(along, 0.7);
      marks.anchor.position.copy(foot);
      marks.wind.position.copy(u).multiplyScalar(-2.5).add(V(0, 2.5, 0.4));
    },
    labels: [
      { text: (_t, p) => `지지물 ${shown(loads(p.kind, p.dir)).pole} N`, at: marks.pole, off: [12, -20] },
      { text: (_t, p) => `전선 3가닥 ${shown(loads(p.kind, p.dir)).wires} N`, at: marks.wire, off: [14, -6], show: (p) => p.dir === 'across' },
      { text: (_t, p) => `애자 셋 ${shown(loads(p.kind, p.dir)).insulators} N`, at: marks.ins, off: [12, 6] },
      { text: (_t, p) => `완금 ${shown(loads(p.kind, p.dir)).arm} N`, at: marks.arm, off: [-34, -6], show: (p) => p.dir === 'along' },
      { text: (_t, p) => `지지선 ${(guy(loads(p.kind, p.dir).moment, p.dist).tension / 1000).toFixed(2)} kN`, at: marks.guy, off: [0, -4] },
      { text: '바람', at: marks.wind, off: [0, 18] },
      { text: '전선', at: [WIRE_X[0], TOP + 0.17, -HALF], off: [-18, -12], show: (p) => p.dir === 'along' },
      { text: '묻힌 2 m', at: [0.35, -depth / 2, 0], off: [40, 4] },
      // 돌려도 땅 위 제자리에 남게 전주 둘레(회전축)에 건다
      { text: '지표면', at: [0, 0, 0], off: [-34, 2] },
    ],
  };
}

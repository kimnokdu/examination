import { THREE, V } from '../../../stage/kit';
import { box, dim, person, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { EARTH } from './earthing.math';

export type Look = 'depth' | 'apart' | 'cover' | 'met' | 'top';
/** place: side 는 철주에서 떼어 묻은 접지극, under 는 철주 밑면 아래에 묻은 접지극. focus: 치수를 보일 곳 */
export interface ElectrodeParams { place: 'side' | 'under'; focus: Look }

/** 길이의 단위는 m. 철주의 반폭, 밑면의 깊이, 접지극의 길이(예) */
const [HALF, BASE, ROD] = [0.1, 0.9, 1.5];
const SIDE_X = HALF + EARTH.apart;
const UNDER_TOP = BASE + EARTH.under;

const electrode: SceneFactory<ElectrodeParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const steel = mat(P.steel, { metal: 0.5, rough: 0.45 });
  const copper = mat(P.copper, { metal: 0.6, rough: 0.35 });
  const green = mat('#2f9e44', { rough: 0.5 });
  const yellow = mat('#ffd43b', { rough: 0.5 });

  const soil = box(4, 2.9, 2.2, mat(P.muted, { opacity: 0.13, rough: 0.9 }), [0.45, -1.45, 0], 0);
  const ground = box(4, 0.02, 2.2, mat(P.muted, { opacity: 0.38, rough: 0.9 }), [0.45, -0.01, 0], 0);
  root.add(soil, ground);

  // 철주: 네 모서리 기둥과 가로대
  const legs: [THREE.Vector3, THREE.Vector3][] = [];
  for (const x of [-HALF, HALF]) for (const z of [-HALF, HALF]) legs.push([V(x, -BASE, z), V(x, 3.1, z)]);
  for (let y = -BASE; y <= 3.1; y += 0.4) {
    for (const s of [-HALF, HALF]) legs.push([V(-HALF, y, s), V(HALF, y, s)], [V(s, y, -HALF), V(s, y, HALF)]);
  }
  root.add(struts(legs, 0.018, steel));

  const man = person(kit, 1.7);
  man.position.set(-1.3, 0, -0.85);
  root.add(man);

  const path = (pts: THREE.Vector3[], r: number, m: THREE.Material, parent: THREE.Object3D = root) => {
    parent.add(struts(pts.slice(1).map((p, i) => [pts[i], p] as const), r, m));
    for (const p of pts.slice(1, -1)) { const s = kit.mesh(new THREE.SphereGeometry(r, 12, 8), m); s.position.copy(p); parent.add(s); }
  };

  const RUN = HALF + 0.06;
  const make = (under: boolean) => {
    const g = new THREE.Group();
    const top = under ? UNDER_TOP : EARTH.depth;
    const x = under ? 0 : SIDE_X;
    const rod = kit.mesh(new THREE.CylinderGeometry(0.045, 0.045, ROD, 20), copper);
    rod.position.set(x, -top - ROD / 2, 0);
    const tip = kit.mesh(new THREE.ConeGeometry(0.045, 0.14, 20), copper);
    tip.rotation.x = Math.PI;
    tip.position.set(x, -top - ROD - 0.07, 0);
    g.add(rod, tip);
    path(under
      ? [V(0, -top, 0), V(0, -top + 0.12, 0), V(RUN + 0.12, -EARTH.depth - 0.1, 0), V(RUN, -EARTH.depth, 0), V(RUN, 2.55, 0)]
      : [V(x, -top, 0), V(RUN + 0.2, -EARTH.depth, 0), V(RUN, -EARTH.depth + 0.14, 0), V(RUN, 2.55, 0)], 0.028, copper, g);
    root.add(g);
    return g;
  };
  const side = make(false);
  const under = make(true);

  // 합성수지관: 지하 0.75 m ~ 지표상 2 m
  const cover = EARTH.coverTop + EARTH.depth;
  const pipe = kit.mesh(new THREE.CylinderGeometry(0.075, 0.075, cover, 24), mat(P.paint, { opacity: 0.55, rough: 0.4 }));
  pipe.position.set(RUN, EARTH.coverTop - cover / 2, 0);
  root.add(pipe);

  // 주접지단자와 거기서 나가는 도체. 덮는 범위를 볼 때는 far 를 감춘다
  const far = new THREE.Group();
  root.add(far);
  const met = box(0.55, 0.14, 0.14, copper, [0.42, 2.6, 0]);
  root.add(met);
  const pe = [V(0.62, 2.67, 0), V(0.62, 3.0, 0), V(1.55, 3.0, -0.7)];
  const seg = pe.flatMap((p, i) => (i === 0 ? [] : Array.from({ length: 7 }, (_, k) => [pe[i - 1].clone().lerp(p, k / 7), pe[i - 1].clone().lerp(p, (k + 1) / 7)] as const)));
  far.add(struts(seg.filter((_, i) => i % 2 === 0), 0.035, green), struts(seg.filter((_, i) => i % 2 === 1), 0.035, yellow));
  far.add(box(0.36, 0.36, 0.36, mat(P.paint, { rough: 0.5 }), [1.73, 3.0, -0.78]));
  path([V(0.62, 2.53, 0), V(0.62, 2.2, 0), V(1.65, 2.2, 0.75)], 0.028, mat(P.alu, { metal: 0.6, rough: 0.4 }), far);
  const water = kit.mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 20), mat(P.iron, { metal: 0.6, rough: 0.4 }));
  water.position.set(1.7, 1.9, 0.8);
  far.add(water);

  const at = (x: number, y: number) => V(x, y, 0.35);
  const groups: Record<string, THREE.Object3D> = {
    depth: dim(kit, V(SIDE_X + 0.35, 0, 0), V(SIDE_X + 0.35, -EARTH.depth, 0)),
    apart: dim(kit, at(HALF, -1.6), at(SIDE_X, -1.6)),
    under: dim(kit, V(-0.4, -BASE, 0.1), V(-0.4, -UNDER_TOP, 0.1)),
    cover: dim(kit, V(-0.38, -EARTH.depth, 0.1), V(-0.38, EARTH.coverTop, 0.1)),
  };
  root.add(...Object.values(groups));

  const show = (f: Look) => (p: ElectrodeParams) => p.focus === f;
  const terminal = (p: ElectrodeParams) => p.focus === 'met' || p.focus === 'top';
  return {
    view: { az: 18, el: 10, dist: 12.5, target: [0.35, 0.2, 0] },
    object: root,
    labels: [
      { text: '지표면', at: [2.2, 0, 0], off: [0, -12] },
      { text: '철주', at: [-HALF, 1.45, 0], off: [-28, 0], show: (p) => p.focus !== 'cover' },
      { text: '철주', at: [-HALF, 2.9, 0], off: [-28, 0], show: (p) => p.focus === 'cover' },
      { text: '접지극', at: [SIDE_X, -1.95, 0], off: [34, 0], show: (p) => p.place === 'side' && p.focus !== 'top' },
      { text: '접지극', at: [0, -2.35, 0], off: [38, 0], show: (p) => p.place === 'under' && p.focus !== 'top' },
      { text: '접지도체', at: [0.7, -EARTH.depth, 0], off: [0, -14], show: (p) => p.place === 'side' && p.focus !== 'top' },
      { text: '접지도체', at: [RUN, -0.95, 0], off: [44, 0], show: (p) => p.place === 'under' && p.focus !== 'top' },
      { text: '접지도체', at: [RUN, 2.4, 0], off: [44, 0], show: (p) => p.focus === 'top' },
      { text: '합성수지관', at: [RUN, 0.9, 0], off: [40, 0], show: (p) => p.focus !== 'met' && p.focus !== 'cover' },
      // 덮는 범위를 볼 때는 사람의 머리보다 위에 붙인다
      { text: '합성수지관', at: [RUN, 2, 0], off: [42, 0], show: (p) => p.focus === 'cover' },
      { text: '0.75 m 이상', at: [SIDE_X + 0.35, -EARTH.depth / 2, 0], off: [44, 0], show: (p) => p.place === 'side' && show('depth')(p) },
      { text: '1 m 이상', at: [HALF + EARTH.apart / 2, -1.6, 0.35], off: [0, 14], show: (p) => p.place === 'side' && show('apart')(p) },
      { text: '밑면에서 0.3 m 이상', at: [-0.4, -BASE - EARTH.under / 2, 0.1], off: [-72, 0], show: (p) => p.place === 'under' },
      { text: '지표상 2 m', at: [-0.38, EARTH.coverTop, 0.1], off: [-44, 0], show: (p) => p.focus === 'cover' },
      { text: '지하 0.75 m', at: [-0.38, -EARTH.depth, 0.1], off: [-48, 0], show: (p) => p.focus === 'cover' },
      { text: '주접지단자', at: [0.42, 2.6, 0], off: [-58, 4], show: terminal },
      { text: '보호도체(녹색-노란색)', at: [1.15, 3.0, -0.4], off: [-6, -16], show: terminal },
      { text: '기기 외함', at: [1.73, 3.2, -0.78], off: [26, 8], show: terminal },
      { text: '등전위본딩 도체', at: [1.15, 2.2, 0.38], off: [8, 14], show: terminal },
      { text: '수도관', at: [1.7, 1.55, 0.8], off: [0, 14], show: terminal },
    ],
    update(_t, p) {
      side.visible = p.place === 'side';
      under.visible = p.place === 'under';
      groups.depth.visible = p.place === 'side' && show('depth')(p);
      groups.apart.visible = p.place === 'side' && show('apart')(p);
      groups.under.visible = p.place === 'under';
      groups.cover.visible = p.focus === 'cover';
      // 사람은 덮는 높이를 견줄 때만 둔다. 다른 장면에서는 철주의 이름표에 머리가 가린다
      man.visible = p.focus === 'cover';
      far.visible = p.focus !== 'cover';
    },
  };
};
export default electrode;

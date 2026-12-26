import { THREE, V, type Kit } from '../../../stage/kit';
import { box, dim, person, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { BASE, DROP, height, LINE, PLACES, S, type Place } from './heights.math';

export interface HeightParams { place: Place; relax: boolean }

/** 미터를 그림의 자리로 */
const at = (x: number, y: number, z: number) => V(x * S, y * S, z * S);
const slab = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => box(w * S, h * S, d * S, m, [x * S, y * S, z * S], 0);
/** 두 전선의 앞뒤 자리[m]와 양 끝 지지물의 자리 */
const [ZD, ZL, END] = [2.2, -2.2, 7];
/** 인입선이 붙는 집 벽의 자리 */
const WALL = 3.5;

export default function scene(kit: Kit): Scene3D<HeightParams> {
  const root = new THREE.Group();
  const ground = kit.mat(kit.P.line, { rough: 0.9, metal: 0 });
  const dark = kit.mat(kit.P.iron, { rough: 0.8 });
  const steel = kit.mat(kit.P.steel, { rough: 0.6 });
  const body = kit.mat(kit.P.muted, { rough: 0.7, metal: 0 });
  root.add(slab(16, 0.1, 11, ground, 0, -0.06, 0));

  const groups = Object.fromEntries(PLACES.map((p) => [p, new THREE.Group()])) as Record<Place, THREE.Group>;
  // 도로와 자동차
  groups.road.add(slab(7, 0.04, 11, dark, 0, 0, 0), slab(0.15, 0.02, 11, ground, 0, 0.04, 0), slab(1.8, 0.7, 4, body, 1.7, 0.6, -0.3), slab(1.6, 0.6, 2.2, body, 1.7, 1.25, -0.5));
  for (const z of [-1.6, 1]) for (const x of [0.85, 2.55]) {
    const wheel = kit.mesh(new THREE.CylinderGeometry(0.35 * S, 0.35 * S, 0.25 * S, 20).rotateZ(Math.PI / 2), dark);
    wheel.position.copy(at(x, 0.35, z));
    groups.road.add(wheel);
  }
  // 철도: 윗면이 레일면(BASE.rail)
  groups.rail.add(slab(4, 0.25, 11, body, 0, 0.12, 0));
  for (let z = -5; z <= 5; z += 1) groups.rail.add(slab(2.6, 0.12, 0.25, dark, 0, 0.3, z));
  for (const x of [-0.72, 0.72]) groups.rail.add(slab(0.14, 0.16, 11, steel, x, BASE.rail - 0.08, 0));
  // 횡단보도교
  groups.bridge.add(slab(4, 0.4, 11, steel, 0, BASE.bridge - 0.2, 0));
  groups.bridge.add(struts([-5, 5].flatMap((z) => [-1.7, 1.7].map((x) => [at(x, 0, z), at(x, BASE.bridge - 0.3, z)] as const)), 0.2 * S, steel));
  groups.bridge.add(struts([-1.9, 1.9].flatMap((x) => [[at(x, BASE.bridge + 1.1, -5.5), at(x, BASE.bridge + 1.1, 5.5)] as const, ...[-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((z) => [at(x, BASE.bridge, z), at(x, BASE.bridge + 1.1, z)] as const)]), 0.05 * S, dark));
  const onDeck = person(kit, 1.7 * S);
  onDeck.position.copy(at(0.3, BASE.bridge, 0));
  groups.bridge.add(onDeck);
  // 그 밖의 곳: 집
  const house = new THREE.Group();
  house.add(slab(4, 5, 4, kit.mat(kit.P.paint, { rough: 0.8, metal: 0 }), WALL + 2, 2.5, 2.4));
  const roof = kit.mesh(new THREE.ConeGeometry(3.1 * S, 1.6 * S, 4).rotateY(Math.PI / 4), dark);
  roof.position.copy(at(WALL + 2, 5.8, 2.4));
  house.add(roof, slab(0.05, 2, 1, dark, WALL - 0.02, 1, 2.6));
  groups.other.add(house);
  for (const p of PLACES) root.add(groups[p]);

  const walker = person(kit, 1.7 * S);
  walker.position.copy(at(-4.6, 0, 3.6));
  root.add(walker);

  // 전선과 지지물은 곳마다 높이가 달라 곳과 조건별로 만들어 두고 골라 보인다
  const poleMat = kit.mat(kit.P.iron, { rough: 0.7 });
  const lineMat = [kit.mat(kit.P.accent, { rough: 0.5, glow: 0.3 }), kit.mat(kit.P.b, { rough: 0.5, glow: 0.3 })] as const;
  const made = new Map<string, THREE.Group>();
  const set = (p: HeightParams) => {
    const key = `${p.place}-${p.relax}`;
    let g = made.get(key);
    if (g) return g;
    g = new THREE.Group();
    const base = BASE[p.place];
    const [yd, yl] = [base + height(DROP, p.place, p.relax), base + height(LINE, p.place, p.relax)];
    const top = Math.max(yd, yl) + 0.6;
    const house = p.place === 'other';
    g.add(struts([[at(-END, 0, 0), at(-END, top, 0)], [at(END, 0, house ? ZL : 0), at(END, top, house ? ZL : 0)]], 0.16 * S, poleMat));
    const arms: [THREE.Vector3, THREE.Vector3][] = [
      [at(-END, yd, 0), at(-END, yd, ZD)], [at(-END, yl, 0), at(-END, yl, ZL)], [at(END, yl, house ? ZL : 0), at(END, yl, ZL)],
    ];
    if (!house) arms.push([at(END, yd, 0), at(END, yd, ZD)]);
    g.add(struts(arms, 0.07 * S, poleMat));
    g.add(struts([[at(-END, yd, ZD), at(house ? WALL : END, yd, ZD)]], 0.09 * S, lineMat[0]));
    g.add(struts([[at(-END, yl, ZL), at(END, yl, ZL)]], 0.09 * S, lineMat[1]));
    // 치수: 재는 바닥에서 전선까지
    g.add(dim(kit, at(-2.8, base, ZD), at(-2.8, yd, ZD), kit.P.accent), dim(kit, at(2.8, base, ZL), at(2.8, yl, ZL), kit.P.b));
    made.set(key, g);
    root.add(g);
    return g;
  };
  // 이름표 자리를 옮길 빈 물체
  const tagD = new THREE.Object3D();
  const tagL = new THREE.Object3D();
  root.add(tagD, tagL);

  const labels: Label<HeightParams>[] = [
    { text: (_, p) => `인입선 ${height(DROP, p.place, p.relax)} m`, at: tagD, color: '--accent', off: [0, -13] },
    { text: (_, p) => `가공전선 ${height(LINE, p.place, p.relax)} m`, at: tagL, color: '--ph-b', off: [0, -13] },
    { text: '지표', at: [-6.2 * S, 0, 5 * S], show: (p) => p.place !== 'bridge' },
    { text: '도로', at: [0, 0, 4.8 * S], show: (p) => p.place === 'road' },
    { text: '레일면', at: [0.72 * S, BASE.rail * S, 4 * S], off: [28, 4], show: (p) => p.place === 'rail' },
    { text: '보도교 노면', at: [1.9 * S, BASE.bridge * S, 4 * S], off: [10, 16], show: (p) => p.place === 'bridge' },
    { text: '집', at: [(WALL + 2) * S, 6.6 * S, 2.4 * S], off: [0, -8], show: (p) => p.place === 'other' },
    { text: '사람 1.7 m', at: [-4.6 * S, 0, 3.6 * S], off: [0, 12] },
  ];

  return {
    view: { az: 24, el: 16, dist: 13.5, target: [0, 1.4, 0] },
    object: root,
    labels,
    update(_, p) {
      const now = set(p);
      for (const g of made.values()) g.visible = g === now;
      for (const q of PLACES) groups[q].visible = q === p.place;
      walker.visible = true;
      const base = BASE[p.place];
      tagD.position.copy(at(-3.4, base + height(DROP, p.place, p.relax), ZD));
      tagL.position.copy(at(3.4, base + height(LINE, p.place, p.relax), ZL));
    },
  };
}

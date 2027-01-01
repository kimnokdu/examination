import { arcPoints, extrude, ringShape, rod, slottedDisc, slottedRing, THREE, V } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { CARBON } from '../1/dc-emf.math';
import { rotorCurrent, torqueI } from './repulsion.math';

export interface RepulsionParams { a: number }
const RAD = Math.PI / 180;
const L = 1.5;
/** 정류자의 가운데와 반지름, 각을 그리는 앞쪽 면 */
const [CZ, CR, ZA] = [1.3, 0.42, 1.78];

/** 2극 단상 반발 전동기. 고정자 권선의 축은 x, 회전자의 축은 z. 전류가 최대인 한 순간 */
const repulsionBrush: SceneFactory<RepulsionParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.4, rough: 0.4 });
  const steel = mat(P.steel, { metal: 0.4, rough: 0.55 });
  root.add(new THREE.Mesh(extrude(slottedRing({ rIn: 1.24, rOut: 1.8, rSlot: 1.46, n: 24, width: 0.13, first: 7.5 * RAD }), L), [steel, kit.laminated(P.steel, 20)]));
  // 고정자 권선: 위쪽 홈과 아래쪽 홈을 잇는다. 코일의 축은 가로(x)
  [82.5, 67.5, 52.5].forEach((d, i) => {
    for (const side of [1, -1]) {
      const z = L / 2 + 0.08 + 0.08 * i;
      const at = (q: THREE.Vector2, zz: number) => V(side * q.x, q.y, zz);
      const over = arcPoints(1.36, d * RAD, -d * RAD, 0.16);
      const [up, down] = [over[0], over[over.length - 1]];
      root.add(kit.tube([...over.map((q) => at(q, z)), at(down, L / 2), at(down, -L / 2), ...over.map((q) => at(q, -z)).reverse(), at(up, -L / 2), at(up, L / 2)], 0.045, copper, true, 110));
    }
  });
  const pole = (r0: number, r1: number, mid: number, color: string) => {
    const m = mat(color, { rough: 0.45, glow: 0.15 }).clone();
    return { m, mesh: new THREE.Mesh(extrude(ringShape(r0, r1, mid - 38 * RAD, mid + 38 * RAD), L + 0.04), m) };
  };
  // 극은 알아보기 쉽게 철심의 앞뒤 면까지 칠한다
  root.add(pole(1.5, 1.78, Math.PI, P.north).mesh, pole(1.5, 1.78, 0, P.south).mesh);

  const rotor = new THREE.Mesh(extrude(slottedDisc({ r: 1.02, rSlot: 0.84, n: 24, width: 0.11, rHole: 0.16 }), L), [mat(P.iron, { metal: 0.35, rough: 0.6 }), kit.laminated(P.iron, 20)]);
  const bars = struts(Array.from({ length: 24 }, (_, k) => { const a = k * 15 * RAD; return [V(0.94 * Math.cos(a), 0.94 * Math.sin(a), -L / 2 - 0.02), V(0.94 * Math.cos(a), 0.94 * Math.sin(a), L / 2 + 0.02)] as const; }), 0.04, copper);
  const shaft = kit.mesh(rod(0.15, L + 2.2, 32), mat(P.steel, { metal: 0.9, rough: 0.25 }));
  shaft.position.z = 0.1;
  root.add(rotor, bars, shaft);
  const seg = mat(P.copper, { metal: 0.8, rough: 0.25 });
  for (let i = 0; i < 24; i++) { const a = i * 15 * RAD; const m = new THREE.Mesh(extrude(ringShape(0.15, CR, a - 6.6 * RAD, a + 6.6 * RAD), 0.42), seg); m.position.z = CZ; root.add(m); }

  // 브러시와 함께 도는 것: 브러시 둘, 단락선, 브러시 축, 회전자의 극
  const arm = new THREE.Group();
  root.add(arm);
  for (const s of [1, -1]) arm.add(box(0.3, 0.17, 0.34, mat(CARBON, { rough: 0.9 }), [s * (CR + 0.16), 0, CZ], 0.01));
  const ink = mat(P.accent, { rough: 0.4, glow: 0.25 });
  arm.add(kit.tube([V(CR + 0.26, 0, CZ), ...arcPoints(0.66, -18 * RAD, -162 * RAD, 0.2).map((q) => V(q.x, q.y, CZ)), V(-CR - 0.26, 0, CZ)], 0.04, ink, false, 60));
  arm.add(struts([[V(-1.75, 0, ZA), V(1.75, 0, ZA)]], 0.018, ink));
  const own = [pole(0.5, 0.82, Math.PI, P.north), pole(0.5, 0.82, 0, P.south)];
  arm.add(...own.map((p) => p.mesh));
  // 이름표의 자리. 힘 화살표가 뻗는 반대쪽에 두려고 update 에서 정한다
  const [rn, rs, end] = [0, 1, 2].map(() => { const o = new THREE.Object3D(); arm.add(o); return o; });

  // 고정자 권선의 축은 점선으로
  root.add(struts(Array.from({ length: 13 }, (_, i) => [V(-2.1 + 0.33 * i, 0, ZA), V(-2.1 + 0.33 * i + 0.2, 0, ZA)] as const), 0.016, mat(P.text)));
  const dots = [-1, 1].map((s) => Array.from({ length: 17 }, (_, k) => {
    const a = s * (k + 1) * 5 * RAD;
    const m = kit.mesh(new THREE.SphereGeometry(0.032, 10, 8), ink);
    m.position.set(1.35 * Math.cos(a), 1.35 * Math.sin(a), ZA);
    root.add(m);
    return m;
  }));
  const forces = [0, 180].map((d) => { const f = kit.arrow(P.force, 0.06, 0.26); root.add(f); return { d, f }; });

  return {
    view: { az: 14, el: 10, dist: 9.8, target: [0, 0, 0.4] },
    object: root,
    labels: [
      { text: '고정자 N', at: [-1.64, -0.9, L / 2], off: [-16, 8], color: '--pole-n', facing: [-1, 0, 1] },
      { text: '고정자 S', at: [1.64, -0.9, L / 2], off: [16, 8], color: '--pole-s', facing: [1, 0, 1] },
      { text: 'N', at: rn, color: '--pole-n', facing: [-0.25, 0, 1], show: (p) => rotorCurrent(p.a) > 0.05 },
      { text: 'S', at: rs, color: '--pole-s', facing: [0.25, 0, 1], show: (p) => rotorCurrent(p.a) > 0.05 },
      { text: '브러시 축', at: end, color: '--accent', facing: [0, 0, 1] },
    ],
    update(_t, p) {
      arm.rotation.z = p.a * RAD;
      const back = p.a < 0 ? 1 : -1;
      rs.position.set(0.78 * Math.cos(22 * RAD), back * 0.78 * Math.sin(22 * RAD), L / 2 + 0.1);
      rn.position.set(-rs.position.x, -rs.position.y, rs.position.z);
      end.position.set(-back * 2.1, -0.34, ZA);
      const i = rotorCurrent(p.a);
      for (const o of own) { o.mesh.visible = i > 0.05; o.m.transparent = true; o.m.opacity = 0.15 + 0.85 * i; }
      dots.forEach((row, s) => row.forEach((m, k) => { m.visible = (s === 0 ? p.a < 0 : p.a > 0) && (k + 1) * 5 < Math.abs(p.a); }));
      const T = torqueI(p.a);
      for (const { d, f } of forces) {
        const a = (p.a + d) * RAD;
        f.visible = Math.abs(T) > 0.05;
        if (f.visible) f.set3([1.14 * Math.cos(a), 1.14 * Math.sin(a), L / 2 + 0.45], [-Math.sin(a), Math.cos(a), 0], 0.95 * T);
      }
    },
  };
};
export default repulsionBrush;

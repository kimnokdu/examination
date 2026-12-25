import { THREE, V } from '../../../stage/kit';
import { heads, ring, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { COIL, coilField, coilPath, crossings, LENGTH, torusField, TORUS, torusPath } from './ampere.math';
import { cross } from './current.math';

export interface CoilParams { kind: 'solenoid' | 'toroid'; path: boolean; r: number }
/** 네모 길: 축 위를 지나는 변의 길이와 바깥 변의 높이 */
export const BOX = { half: 0.75, top: 1.45 };
/** 토로이드 안의 자계 화살표: r = R 에서의 길이 */
const ARROW = 0.62;

const coils: SceneFactory<CoilParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const line = mat(P.b, { rough: 0.5, glow: 0.2 });
  const walk = mat(P.c, { rough: 0.5, glow: 0.3 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });

  const sol = new THREE.Group();
  const wire = coilPath.map((p) => V(...p));
  sol.add(kit.tube(wire, 0.035, copper, false, wire.length * 2));
  // 앞쪽을 지나는 자리마다 전류의 방향
  sol.add(heads(wire, flow, [1, 4, 7, 10, 13].map((k) => (k + 0.75) / COIL.turns), 0.2));

  // 실제 자계를 따라간 선. 축을 품은 면에서 그어 축 둘레로 돌린다
  const lines = new THREE.Group();
  const field = (p: THREE.Vector3, out: THREE.Vector3) => out.set(...coilField([p.x, p.y, p.z]));
  for (const y of [0.18, 0.45]) {
    const right = trace(field, V(0, y, 0), { step: 0.08, bound: 2.85, max: 140 });
    const all = [...right.slice(1).map((p) => V(-p.x, p.y, p.z)).reverse(), ...right];
    for (let k = 0; k < 4; k++) {
      const l = all.map((p) => p.clone().applyAxisAngle(V(1, 0, 0), (k * Math.PI) / 2 + (y > 0.3 ? Math.PI / 4 : 0)));
      lines.add(kit.tube(l, 0.014, line, false, 120), heads(l, line, [0.1, 0.5, 0.92], 0.16));
    }
  }
  sol.add(lines);

  const boxy = new THREE.Group();
  const { half, top } = BOX;
  const bar = (a: [number, number, number], b: [number, number, number]) => kit.tube([V(...a), V(...b)], 0.022, walk, false, 2);
  const way = (at: [number, number, number], d: [number, number]) => heads([V(...at), V(at[0] + d[0], at[1] + d[1], at[2])], walk, [0.5], 0.22);
  boxy.add(bar([-half, 0, 0], [half, 0, 0]), bar([half, 0, 0], [half, top, 0]), bar([half, top, 0], [-half, top, 0]), bar([-half, top, 0], [-half, 0, 0]));
  boxy.add(way([half, top * 0.7, 0], [0, 0.2]), way([0.1, top, 0], [-0.2, 0]), way([-half, top * 0.75, 0], [0, -0.2]));
  boxy.add(kit.arrow(P.b, 0.05, 0.24).set3([-0.6, -0.14, 0], [1, 0, 0], 1.2));
  for (const x of crossings) if (Math.abs(x) < half) { const m = kit.mesh(new THREE.SphereGeometry(0.075, 16, 12), flow); m.position.set(x, COIL.r, 0); boxy.add(m); }
  sol.add(boxy);

  const tor = new THREE.Group();
  const wind = torusPath.map((p) => V(...p));
  tor.add(kit.tube(wind, 0.028, copper, true, wind.length * 2));
  // 구멍 쪽에서 올라오고 바깥에서 내려가는 자리의 화살촉
  const marks = [0.5, 1].flatMap((half) => Array.from({ length: 8 }, (_, k) => (k * 3 + half) / TORUS.N)).map((u) => (u >= 1 ? 1 - 1e-3 : u));
  tor.add(heads([...wind, wind[0]], flow, marks, 0.17));
  const track = ring(1, walk, 0.015);
  tor.add(track);
  const inside = Array.from({ length: 8 }, () => { const a = kit.arrow(P.b, 0.042, 0.2); tor.add(a); return a; });
  root.add(sol, tor);
  const tagWalk = new THREE.Object3D();
  root.add(tagWalk);

  return {
    view: { az: 20, el: 18, dist: 11 },
    object: root,
    labels: [
      { text: '자계 H', at: [LENGTH / 2 + 0.3, 0, 0], color: '--ph-b', off: [0, 34], show: (p) => p.kind === 'solenoid' && !p.path },
      { text: '전류 I', at: [-1.2, -COIL.r, 0.2], color: '--flow', off: [0, 22], show: (p) => p.kind === 'solenoid' },
      { text: '자계 H', at: [0, -0.14, 0], color: '--ph-b', off: [0, 18], show: (p) => p.kind === 'solenoid' && p.path },
      { text: '네모 길', at: [0, top, 0], color: '--ph-c', off: [0, -18], show: (p) => p.kind === 'solenoid' && p.path },
      { text: '도는 길', at: tagWalk, color: '--ph-c', off: [0, 20], show: (p) => p.kind === 'toroid' },
      { text: '코일', at: [0, 0.5, -TORUS.R], off: [0, -18], show: (p) => p.kind === 'toroid' },
    ],
    update(_, p) {
      sol.visible = p.kind === 'solenoid';
      tor.visible = p.kind === 'toroid';
      lines.visible = !p.path;
      boxy.visible = p.path;
      track.scale.set(p.r, 1, p.r);
      tagWalk.position.set(p.r * 0.34, 0, p.r * 0.94);
      const len = (ARROW * torusField(p.r)) / torusField(TORUS.R);
      inside.forEach((a, i) => {
        const f = ((i + 0.3) * Math.PI) / 4;
        const at = V(p.r * Math.cos(f), 0, -p.r * Math.sin(f));
        a.set3(at, V(...cross([0, 1, 0], [at.x, 0, at.z])), len);
      });
    },
  };
};
export default coils;

import { THREE, V } from '../../../stage/kit';
import { charge, heads, ring, trace, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { BALL, ballAt, madeE, madeH, magnetB, MAGNET } from './laws.math';

/** D: 전하를 감싼 면, B: 자석의 한쪽 끝을 감싼 면, E: 변하는 B, J: 전류, H: 변하는 D. k 는 부호 */
export interface LawParams { law: 'D' | 'B' | 'E' | 'J' | 'H'; k: 1 | -1 }
export const PERIOD = 4;
const R = 1.45; // 도는 장을 그린 고리

const laws: SceneFactory<LawParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const groups: { on: (p: LawParams) => boolean; g: THREE.Object3D }[] = [];
  const put = (g: THREE.Object3D, on: (p: LawParams) => boolean) => { root.add(g); groups.push({ on, g }); };
  const green = mat(P.b, { rough: 0.5, glow: 0.2 });

  for (const k of [1, -1] as const) {
    // 전하에서 나가거나 전하로 들어가는 전속. 거리가 같은 면이라 길이가 모두 같다
    const g = new THREE.Group();
    g.add(charge(kit, k, 0.26), veil(kit, new THREE.SphereGeometry(1.35, 48, 32), P.accent, 0.13));
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 18; i++) {
      const y = 1 - (2 * i + 1) / 18; const s = Math.sqrt(1 - y * y);
      const u = V(s * Math.cos(i * golden), y, s * Math.sin(i * golden));
      g.add(kit.arrow(P.a, 0.035, 0.2).set3(u.clone().multiplyScalar(k > 0 ? 1.0 : 1.8), u, k * 0.8));
    }
    put(g, (p) => p.law === 'D' && p.k === k);

    const ball = veil(kit, new THREE.SphereGeometry(BALL, 48, 32), P.accent, 0.17);
    ball.position.set(...ballAt(k));
    put(ball, (p) => p.law === 'B' && p.k === k);

    // 도는 장: 고리와 화살표
    for (const [law, way, color] of [['E', madeE, P.a], ['J', madeH, P.b], ['H', madeH, P.b]] as const) {
      const r = new THREE.Group();
      r.add(ring(R, mat(color, { rough: 0.5, glow: 0.2 }), 0.016));
      for (let i = 0; i < 6; i++) { const f = (i * Math.PI) / 3 + 0.35; const at = V(R * Math.cos(f), 0, -R * Math.sin(f)); r.add(kit.arrow(color, 0.05, 0.25).set3(at, V(...way(k, [at.x, 0, at.z])), 0.7)); }
      put(r, (p) => p.law === law && p.k === k);
    }
    const wire = new THREE.Group();
    wire.add(kit.arrow(P.accent, 0.05, 0.26).set3([0.26, -k * 0.95, 0], [0, k, 0], 0.9), kit.arrow(P.accent, 0.05, 0.26).set3([0.26, k * 0.55, 0], [0, k, 0], 0.9));
    put(wire, (p) => p.law === 'J' && p.k === k);
  }

  // 막대자석과 B 의 선. 속은 비쳐 보이게 한다
  const magnet = new THREE.Group();
  for (const k of [1, -1]) {
    const half = kit.mesh(new THREE.CylinderGeometry(MAGNET.r, MAGNET.r, MAGNET.half, 40), mat(k > 0 ? P.north : P.south, { rough: 0.5, opacity: 0.4 }));
    half.position.y = (k * MAGNET.half) / 2;
    magnet.add(half);
  }
  const field = (p: THREE.Vector3, out: THREE.Vector3) => out.set(...magnetB([p.x, p.y, p.z]));
  for (const x of [0.14, 0.26]) {
    const up = trace(field, V(x, 0, 0), { step: 0.05, bound: 1.95, stop: (p) => p.y < 0 });
    const down = up.slice(1).map((p) => V(p.x, -p.y, p.z)).reverse();
    for (let i = 0; i < 6; i++) {
      const l = [...down, ...up].map((p) => p.clone().applyAxisAngle(V(0, 1, 0), (i * Math.PI) / 3 + x));
      magnet.add(kit.tube(l, 0.013, green, false, 80), heads(l, green, [0.12, 0.3, 0.5, 0.7, 0.88], 0.15));
    }
  }
  put(magnet, (p) => p.law === 'B');

  const copper = kit.tube([V(0, -1.9, 0), V(0, 1.9, 0)], 0.07, mat(P.copper, { metal: 0.7, rough: 0.35 }), false, 2);
  put(copper, (p) => p.law === 'J');

  // 고르게 변하는 B 나 D: 화살표가 자라거나 준다
  const grow = (['E', 'H'] as const).map((law) => {
    const color = law === 'E' ? P.b : P.a;
    const g = new THREE.Group();
    const area = veil(kit, new THREE.CylinderGeometry(1.02, 1.02, 1.7, 48, 1, true), color, 0.1);
    const arrows = Array.from({ length: 7 }, (_, i) => { const f = (i * Math.PI) / 3; const at = i === 6 ? [0, 0] : [0.68 * Math.cos(f), 0.68 * Math.sin(f)]; const a = kit.arrow(color, 0.05, 0.25); g.add(a); return { at, a }; });
    g.add(area);
    put(g, (p) => p.law === law);
    return { law, arrows };
  });

  return {
    view: { az: 24, el: 24, dist: 9.4 },
    object: root,
    update(t, p) {
      for (const { on, g } of groups) g.visible = on(p);
      const q = (t % PERIOD) / PERIOD;
      const len = 0.35 + 1.15 * (p.k > 0 ? q : 1 - q);
      for (const { arrows } of grow) for (const { at, a } of arrows) a.set3([at[0], -len / 2, at[1]], [0, 1, 0], len);
    },
  };
};
export default laws;

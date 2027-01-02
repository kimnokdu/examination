import { THREE, V } from '../../../stage/kit';
import { Beads, box, heads, ring, trace, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { across, energyPath, fields, HALF_GAP, hCircle, WIRE } from './line.math';

/** show: 단면에서 보이는 것, sign: 위 전선이 +(1)인가, lossy: 전선의 저항 */
export interface FlowParams { show: 'E' | 'H' | 'P'; sign: 1 | -1; lossy: boolean }
export const PERIOD = 5;
const [X0, X1] = [-2.5, 2.5];
/** 에너지의 길이 단면에서 떠나는 자리 */
const STARTS: [number, number][] = [[0, 0.3], [0, -0.3], [0.55, 0], [-0.55, 0], [0.2, 0.75], [-0.2, -0.75], [0.75, 0.55], [-0.75, 0.55], [0.75, -0.55], [-0.75, -0.55]];
/** 화살표 셋을 두는 점. 저항이 있으면 위 전선 가까이에서 P 가 전선 쪽으로 기운 것을 본다 */
export const probe = (lossy: boolean): [number, number, number] => (lossy ? [0, 0.62, 0.45] : [0, 0, 0.5]);
const LEN = 0.85;

const flow: SceneFactory<FlowParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { rough: 0.4, metal: 0.6 });
  for (const y of [HALF_GAP, -HALF_GAP]) root.add(kit.tube([V(X0 - 0.15, y, 0), V(X1 + 0.15, y, 0)], WIRE, copper, false, 2));
  root.add(box(0.5, 2 * HALF_GAP + 0.5, 0.5, mat(P.muted, { rough: 0.6 }), [X0 - 0.4, 0, 0], 0.08));
  root.add(box(0.34, 2 * HALF_GAP + 0.3, 0.34, mat(P.steel, { rough: 0.5, metal: 0.4 }), [X1 + 0.32, 0, 0], 0.08));
  // 전원의 +, − 표시: 앞면의 막대
  const white = mat('#ffffff', { rough: 0.6, glow: 0.3 });
  const marks = ([1, -1] as const).map((sign) => {
    const g = new THREE.Group();
    for (const top of [1, -1]) {
      const y = top * HALF_GAP * 0.72;
      g.add(box(0.26, 0.07, 0.03, white, [X0 - 0.4, y, 0.27], 0.01));
      if (top === sign) g.add(box(0.07, 0.26, 0.03, white, [X0 - 0.4, y, 0.27], 0.01));
    }
    root.add(g);
    return { sign, g };
  });
  const currents = [1, -1].map((top) => { const a = kit.arrow(P.accent, 0.06, 0.36); root.add(a); return { top, a }; });

  const plane = veil(kit, new THREE.CircleGeometry(2.25, 48).rotateY(Math.PI / 2), P.muted, 0.1);
  plane.scale.set(1, 1.12, 1);
  root.add(plane);

  // 단면의 전기력선: 위 전선에서 나와 아래 전선으로 간다
  const eMat = mat(P.a, { rough: 0.5, glow: 0.3 });
  const eLines = new THREE.Group();
  const eHeads = ([1, -1] as const).map(() => new THREE.Group());
  for (const deg of [180, 132, 228, 88, 272]) {
    const t = (deg * Math.PI) / 180;
    const pts = trace((p, out) => out.set(...across(p.y, p.z, 1)), V(0, HALF_GAP + 0.12 * Math.cos(t), 0.12 * Math.sin(t)),
      { step: 0.04, max: 400, bound: 2.7, stop: (p) => Math.hypot(p.y + HALF_GAP, p.z) < 0.12 });
    eLines.add(kit.tube(pts, 0.014, eMat, false, Math.min(200, pts.length)));
    eHeads[0].add(heads(pts, eMat, [0.5], 0.2));
    eHeads[1].add(heads([...pts].reverse(), eMat, [0.5], 0.2));
  }
  root.add(eLines, ...eHeads);

  // 단면의 자력선: 전위가 같은 원
  const hMat = mat(P.b, { rough: 0.5, glow: 0.3 });
  const hLines = new THREE.Group();
  const hHeads = ([1, -1] as const).map(() => new THREE.Group());
  for (const c of [1.0, 1.7, -1.0, -1.7]) {
    const { y, r } = hCircle(c);
    const o = ring(r, hMat, 0.014);
    o.rotation.z = Math.PI / 2;
    o.position.y = y;
    hLines.add(o);
    const pts = Array.from({ length: 73 }, (_, i) => V(0, y + r * Math.cos((i * Math.PI) / 36), r * Math.sin((i * Math.PI) / 36)));
    // 원의 한 점에서 H 가 도는 쪽으로 차례를 맞춘다
    const h = V(...fields(y + r, 0, 1, false).H);
    const way = h.dot(pts[1].clone().sub(pts[0])) > 0 ? pts : [...pts].reverse();
    hHeads[0].add(heads(way, hMat, [0.22, 0.72], 0.2));
    hHeads[1].add(heads([...way].reverse(), hMat, [0.22, 0.72], 0.2));
  }
  root.add(hLines, ...hHeads);

  // 에너지의 길과 구슬
  const pMat = mat(P.c, { rough: 0.4, glow: 0.4 });
  const paths = [false, true].map((lossy) => {
    const g = new THREE.Group();
    const beads = STARTS.map(([y, z]) => {
      const pts = energyPath(y, z, lossy, X0, X1).map((p) => V(...p));
      g.add(kit.tube(pts, 0.008, mat(P.c, { rough: 0.8, opacity: 0.45 }), false, Math.min(100, pts.length)));
      // 길이가 달라도 구슬의 간격과 빠르기가 비슷하게 개수를 길이에 맞춘다
      const n = Math.max(1, Math.round((pts.length * 0.04) / 0.9));
      const b = new Beads(pts, pMat, { n, r: 0.06 });
      g.add(b);
      return { b, n };
    });
    root.add(g);
    return { lossy, g, beads };
  });

  const arrows = { E: kit.arrow(P.a, 0.05, 0.26), H: kit.arrow(P.b, 0.05, 0.26), P: kit.arrow(P.c, 0.065, 0.3) };
  const dot = kit.mesh(new THREE.SphereGeometry(0.08, 16, 12), mat(P.text, { rough: 0.5 }));
  root.add(arrows.E, arrows.H, arrows.P, dot);
  const tips = { E: new THREE.Object3D(), H: new THREE.Object3D(), P: new THREE.Object3D() };
  root.add(tips.E, tips.H, tips.P);

  return {
    view: { az: 40, el: 20, dist: 10.5 },
    object: root,
    labels: [
      { text: '전원', at: [X0 - 0.4, -HALF_GAP - 0.55, 0] },
      { text: '부하', at: [X1 + 0.32, -HALF_GAP - 0.5, 0] },
      { text: 'I', at: [-1.45, HALF_GAP + 0.62, 0], color: '--flow' },
      { text: 'E', at: tips.E, color: '--ph-a' },
      { text: 'H', at: tips.H, color: '--ph-b', show: (p) => p.show !== 'E' },
      { text: 'P', at: tips.P, color: '--ph-c', show: (p) => p.show === 'P' },
    ],
    update(t, p) {
      const q = (t % PERIOD) / PERIOD;
      for (const m of marks) m.g.visible = m.sign === p.sign;
      for (const { top, a } of currents) {
        const way = top * p.sign;
        a.set3([-1.45 - 0.45 * way, top * (HALF_GAP + 0.28), 0], [way, 0, 0], 0.9);
      }
      eLines.visible = p.show === 'E';
      hLines.visible = p.show === 'H';
      eHeads.forEach((g, i) => { g.visible = p.show === 'E' && (i === 0) === (p.sign === 1); });
      hHeads.forEach((g, i) => { g.visible = p.show === 'H' && (i === 0) === (p.sign === 1); });
      plane.visible = p.show !== 'P';
      for (const set of paths) {
        set.g.visible = p.show === 'P' && set.lossy === p.lossy;
        for (const s of set.beads) s.b.move((q * 3) / s.n);
      }
      const at = V(...probe(p.lossy));
      dot.position.copy(at);
      const f = fields(at.y, at.z, p.sign, p.lossy);
      for (const key of ['E', 'H', 'P'] as const) {
        const dir = V(...f[key]).normalize();
        const on = key === 'E' || p.show === 'P' || (p.show === 'H' && key === 'H');
        arrows[key].set3(at, dir, LEN);
        arrows[key].visible = on;
        tips[key].position.copy(at).addScaledVector(dir, LEN + 0.24);
      }
    },
  };
};
export default flow;

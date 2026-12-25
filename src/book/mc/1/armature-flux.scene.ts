import { arcPoints, extrude, rod, slottedDisc, THREE, V } from '../../../stage/kit';
import { box, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { currentSign, fluxLines, interPole, neutralShift, type ReactionParams } from './armature-reaction.math';
import { CARBON, TAU, TURN } from './dc-emf.math';

const D = 1.5;
const FACE = D / 2;
const SLOTS = 20;
const RAD = Math.PI / 180;

/** 2극 직류기의 앞면. 자력선은 앞면 바로 앞에 그린다. 앞이 정류자 쪽이고 전기자는 시계 반대 방향으로 돈다 */
const fluxScene: SceneFactory<ReactionParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const pole = (side: 1 | -1) => {
    const s = new THREE.Shape([...arcPoints(1.12, -55 * RAD, 55 * RAD), new THREE.Vector2(1.18, 0.92), new THREE.Vector2(1.45, 0.62), new THREE.Vector2(2.1, 0.62), new THREE.Vector2(2.1, -0.62), new THREE.Vector2(1.45, -0.62), new THREE.Vector2(1.18, -0.92)]);
    const m = new THREE.Mesh(extrude(s, D), mat(side < 0 ? P.north : P.south, { rough: 0.5, opacity: 0.6 }));
    m.rotation.z = side < 0 ? Math.PI : 0;
    return m;
  };
  root.add(pole(-1), pole(1));

  const spin = new THREE.Group();
  spin.add(new THREE.Mesh(extrude(slottedDisc({ r: 1, rSlot: 0.8, n: SLOTS, width: 0.17, first: Math.PI / SLOTS }), D), mat(P.steel, { metal: 0.35, rough: 0.6 })));
  const shaft = kit.mesh(rod(0.15, D + 0.5), mat(P.iron, { metal: 0.8, rough: 0.3 }));
  spin.add(shaft);
  root.add(spin);
  const ink = mat(P.accent, { glow: 0.45, rough: 0.5 });
  const mark = () => {
    const dot = kit.mesh(new THREE.SphereGeometry(0.06, 16, 12), ink);
    const cross = new THREE.Group();
    for (const a of [1, -1]) { const b = kit.mesh(new THREE.BoxGeometry(0.17, 0.04, 0.03), ink); b.rotation.z = (a * Math.PI) / 4; cross.add(b); }
    const g = new THREE.Group(); g.add(dot, cross); root.add(g);
    return { g, dot, cross };
  };
  const bars = Array.from({ length: SLOTS }, (_, i) => ({ at: ((i + 0.5) * 360) / SLOTS, ...mark() }));
  // 보상권선: 자극 면의 홈에 넣은 도체. 마주 보는 전기자 도체와 전류가 반대다
  const comps = [0, 180].flatMap((c) => [-40, -20, 0, 20, 40].map((d) => ({ at: c + d, ...mark() })));
  for (const c of comps) c.g.position.set(1.21 * Math.cos(c.at * RAD), 1.21 * Math.sin(c.at * RAD), FACE + 0.07);

  const [pn, ps, off] = [mat(P.north, { rough: 0.5 }), mat(P.south, { rough: 0.5 }), mat(P.iron, { rough: 0.6 })];
  const inters = ([1, -1] as const).map((side) => { const m = box(0.34, 0.58, D, off, [0, side * 1.45, 0], 0.02); root.add(m); return { side, m }; });
  for (const side of [1, -1]) root.add(box(0.2, 0.26, 0.3, mat(CARBON, { rough: 0.9 }), [0, side * 1.0, FACE + 0.24], 0.01));

  // 도는 쪽을 나타내는 굽은 화살표
  const arc = arcPoints(0.36, 0.5, 4.4).map((q) => V(q.x, q.y, FACE + 0.06));
  const way = mat(P.c, { glow: 0.2 });
  const tip = kit.mesh(new THREE.ConeGeometry(0.085, 0.2, 20), way);
  tip.position.set(0.36 * Math.cos(4.5), 0.36 * Math.sin(4.5), FACE + 0.06); tip.rotation.z = 4.5;
  root.add(kit.tube(arc, 0.026, way, false, 60), tip);

  // 중성축: 기하학적인 것(제자리)과 전기적인 것
  const plane = (color: string, opacity: number) => { const g = new THREE.Group(); g.add(veil(kit, new THREE.BoxGeometry(0.02, 3.5, D + 0.2), color, opacity), box(0.035, 3.5, 0.035, mat(color, { glow: 0.3 }), [0, 0, FACE + 0.12], 0)); root.add(g); return g; };
  plane(P.muted, 0.08);
  const axis = plane(P.a, 0.2);
  axis.name = 'neutral';

  const tubes = new THREE.Group();
  root.add(tubes);
  const line = mat(P.b, { glow: 0.3, rough: 0.5 });
  let drawn = '';

  return {
    view: { az: 16, el: 12, dist: 8.2 },
    object: root,
    labels: [
      { text: 'N', at: [-2.0, 0.85, FACE], color: '--pole-n', facing: [0, 0, 1] },
      { text: 'S', at: [2.0, 0.85, FACE], color: '--pole-s', facing: [0, 0, 1] },
      { text: (_, p) => `보극 ${interPole(p) ?? '(꺼짐)'}`, at: [0.2, 1.55, FACE], show: (p) => p.inter, off: [34, 0], facing: [0, 0, 1] },
      { text: (_, p) => { const q = interPole(p); return `보극 ${q ? (q === 'N' ? 'S' : 'N') : '(꺼짐)'}`; }, at: [0.2, -1.55, FACE], show: (p) => p.inter, off: [34, 0], facing: [0, 0, 1] },
    ],
    update(t, p) {
      const turn = (t / TURN) * 360;
      spin.rotation.z = (t / TURN) * TAU;
      for (const b of bars) {
        const d = b.at + turn;
        b.g.position.set(0.9 * Math.cos(d * RAD), 0.9 * Math.sin(d * RAD), FACE + 0.07);
        const i = p.load > 0 ? currentSign(d, p.mode) : 0;
        b.dot.visible = i > 0; b.cross.visible = i < 0;
      }
      for (const c of comps) {
        const i = p.comp && p.load > 0 ? -currentSign(c.at, p.mode) : 0;
        c.dot.visible = i > 0; c.cross.visible = i < 0;
      }
      const top = interPole(p);
      for (const { side, m } of inters) { m.visible = p.inter; m.material = !top ? off : (top === 'N') === (side > 0) ? pn : ps; }
      axis.rotation.z = neutralShift(p) * RAD;
      axis.visible = p.main;
      const key = JSON.stringify(p);
      if (key !== drawn) {
        drawn = key;
        for (const c of [...tubes.children] as THREE.Mesh[]) { tubes.remove(c); c.geometry.dispose(); }
        for (const { pts, closed } of fluxLines(p, p.main ? 7 : 6)) {
          const path = pts.map(([x, y]) => V(x, y, FACE + 0.025));
          tubes.add(kit.tube(path, 0.015, line, closed, 90));
          for (const u of closed ? [0.22] : [0.3, 0.68]) {
            const i = Math.max(1, Math.min(path.length - 2, Math.round(u * path.length)));
            const h = kit.mesh(new THREE.ConeGeometry(0.052, 0.15, 14), line);
            h.position.copy(path[i]);
            h.quaternion.setFromUnitVectors(V(0, 1, 0), path[i + 1].clone().sub(path[i - 1]).normalize());
            tubes.add(h);
          }
        }
      }
    },
  };
};
export default fluxScene;

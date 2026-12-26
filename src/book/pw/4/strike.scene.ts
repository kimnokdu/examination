import { THREE, V } from '../../../stage/kit';
import { Beads, box, heads, tower, turned } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { flashesOver, towerPotential } from './lightning.math';

/** strike: 벼락이 치는가, buried: 매설지선을 묻었는가 */
export interface StrikeParams { strike: boolean; buried: boolean }
export const PERIOD = 6;

/** 땅의 높이, 탑의 높이, 벼락이 맞는 자리(가공지선 위, 탑 가까이), 선로의 절반 길이 */
const [G, H, HIT, END] = [-1.8, 3.4, 0.9, 3];
const TOP = G + H;
/** 전선: 상, 팔 끝의 x 와 높이(발밑에서) */
const PHASES = [{ name: 'a', x: -0.95, y: 2.65 }, { name: 'b', x: 1.35, y: 1.95 }, { name: 'c', x: -1.35, y: 1.95 }] as const;
/** 애자련의 길이 */
const DROP = 0.42;
const zig = (from: THREE.Vector3, to: THREE.Vector3, n: number, w: number) =>
  Array.from({ length: n + 1 }, (_, i) => from.clone().lerp(to, i / n).add(i === 0 || i === n ? V(0, 0, 0) : V(i % 2 ? w : -w, 0, 0)));

const strike: SceneFactory<StrikeParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const steel = mat(P.steel, { metal: 0.5, rough: 0.45 });
  const current = mat(P.accent, { rough: 0.4, metal: 0, glow: 0.55 });

  const pylon = tower({ h: H, base: 1.1, top: 0.24, arms: [[PHASES[0].y, Math.abs(PHASES[0].x)], [PHASES[1].y, PHASES[1].x]] }, steel, 0.022);
  pylon.position.y = G;
  root.add(pylon);

  const wire = (pts: THREE.Vector3[], r: number, material: THREE.Material) => root.add(kit.tube(pts, r, material, false, 40));
  wire([V(0, TOP, -END), V(0, TOP, END)], 0.022, mat(P.text, { rough: 0.6 }));
  const colors = [P.a, P.b, P.c];
  PHASES.forEach((p, k) => {
    const y = G + p.y - DROP;
    wire([V(p.x, y, -END), V(p.x, y, END)], 0.034, mat(colors[k], { rough: 0.45 }));
    // 애자련: 접시 다섯 장
    for (let i = 0; i < 5; i++) {
      const d = turned([[0.02, -0.03], [0.085, -0.02], [0.02, 0.03]], mat(P.paint, { rough: 0.35 }), 20);
      d.position.set(p.x, y + 0.06 + i * 0.075, 0);
      root.add(d);
    }
  });

  const soil = box(3.4, 0.55, 5.6, mat(P.muted, { opacity: 0.16, rough: 0.9 }), [0, G - 0.275, 0], 0);
  root.add(soil);
  // 매설지선: 탑의 발에서 선로를 따라 땅속으로 길게
  const deep = G - 0.32;
  const rods = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [V(sx * 0.55, G, sz * 0.55), V(sx * 0.6, deep, sz * 0.75), V(sx * 0.6, deep, sz * 2.6)]));
  const buried = new THREE.Group();
  for (const pts of rods) buried.add(kit.tube(pts, 0.028, mat(P.copper, { metal: 0.6, rough: 0.4 }), false, 40));
  root.add(buried);
  // 매설지선이 없을 때의 짧은 기초
  const stubs = new THREE.Group();
  const short = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [V(sx * 0.55, G, sz * 0.55), V(sx * 0.6, deep, sz * 0.6)]));
  for (const pts of short) stubs.add(kit.tube(pts, 0.05, steel, false, 4));
  root.add(stubs);

  const cloud = new THREE.Group();
  for (const [x, y, z, r] of [[0, 2.75, 0.9, 0.42], [-0.45, 2.68, 0.9, 0.3], [0.45, 2.7, 0.85, 0.32], [0.05, 2.72, 0.5, 0.3]]) {
    const s = kit.mesh(new THREE.SphereGeometry(r, 24, 16), mat(P.muted, { opacity: 0.55, rough: 0.9 }));
    s.position.set(x, y, z); s.scale.y = 0.6; cloud.add(s);
  }
  root.add(cloud);

  const hit = V(0, TOP, HIT);
  const bolt = kit.tube(zig(V(0.05, 2.55, HIT), hit, 6, 0.17), 0.045, current, false, 60);
  root.add(bolt);

  // 뇌전류의 길: 가공지선 양쪽과 철탑, 땅속
  const flows = new THREE.Group();
  const beads = (pts: THREE.Vector3[], n: number, r = 0.055, at = [0.55]) => {
    const b = new Beads(pts, current, { n, r });
    const h = heads(pts, current, at, 0.2);
    const g = new THREE.Group();
    g.add(b, h); flows.add(g);
    return { g, b };
  };
  const down = V(0, TOP, 0);
  const common = [beads([hit, V(0, TOP, END)], 6), beads([hit, down, V(0, TOP, -END)], 9)];
  // 탑에서는 네 다리(주주재)를 타고 내려가 그대로 땅속으로 이어진다. 화살촉은 다리와 땅속의 쇠 위에 둔다
  const legs = (pts: THREE.Vector3[]) => [down, V(Math.sign(pts[0].x) * 0.12, TOP, Math.sign(pts[0].z) * 0.12), ...pts];
  const deepFlows = rods.map((pts) => beads(legs(pts), 11, 0.05, [0.4, 0.86]));
  const shallow = short.map((pts) => beads(legs(pts), 8, 0.05, [0.5, 0.96]));
  root.add(flows);

  // 역섬락: a 상 애자련을 건너뛰는 불꽃과, 전선을 타고 퍼지는 서지
  const arc = new THREE.Group();
  const a = PHASES[0];
  const [from, to] = [V(a.x, G + a.y, 0.06), V(a.x, G + a.y - DROP, 0.06)];
  arc.add(kit.tube(zig(from, to, 5, 0.15), 0.035, current, false, 40));
  const onArm = [V(0, G + a.y, 0), from];
  const surges = [onArm, [to, V(a.x, to.y, END)], [to, V(a.x, to.y, -END)]].map((pts) => {
    const b = new Beads(pts, current, { n: pts[1].z === 0 || pts === onArm ? 3 : 6, r: 0.06 });
    arc.add(b, heads(pts, current, [0.6], 0.18));
    return b;
  });
  root.add(arc);

  return {
    view: { az: 52, el: 14, dist: 14, target: [0, 0.1, 0] },
    object: root,
    labels: [
      { text: '가공지선', at: [0, TOP, -2.5], off: [0, -12] },
      ...PHASES.map((p, k) => ({ text: `${p.name}상`, at: [p.x, G + p.y - DROP, p.name === 'b' ? -2.7 : 2.7] as [number, number, number], color: `--ph-${'abc'[k]}`, off: [0, p.name === 'b' ? -14 : 14] as [number, number] })),
      { text: '철탑', at: [0.5, G + 0.55, 0.5], off: [20, 0] },
      { text: '매설지선', at: [0.6, deep, 1.45], show: (p) => p.buried, off: [0, 16] },
      { text: '짧은 기초', at: [0.6, deep, 0.6], show: (p) => !p.buried, off: [12, 16] },
      { text: (_t, p) => `탑 전위 ${towerPotential(p.buried).toLocaleString('en-US')} kV`, at: [0, G + 2.2, 0], show: (p) => p.strike, off: [64, 0] },
      { text: '역섬락', at: [a.x, G + a.y - DROP / 2, 0], show: (p) => p.strike && flashesOver(p.buried), off: [-34, 0] },
    ],
    update(t, p) {
      const s = ((t % PERIOD) / PERIOD) * 5;
      bolt.visible = cloud.visible = flows.visible = p.strike;
      buried.visible = p.buried;
      stubs.visible = !p.buried;
      for (const f of common) f.b.move(s);
      for (const f of deepFlows) { f.g.visible = p.buried; f.b.move(s); }
      for (const f of shallow) { f.g.visible = !p.buried; f.b.move(s); }
      arc.visible = p.strike && flashesOver(p.buried);
      for (const b of surges) b.move(s);
    },
  };
};
export default strike;

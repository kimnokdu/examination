import { THREE, V } from '../../../stage/kit';
import { Beads, turned } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { charge, current, ringField, ringWay } from './displacement.math';

/** flat: 전선을 감싼 고리와 평평한 면, bag: 같은 고리에 씌운 주머니 면, gap: 극판 사이의 고리 */
export interface GapParams { mode: 'flat' | 'bag' | 'gap'; r: number; d: boolean }
/** 극판의 반지름, 극판 안쪽 면의 높이, 전선 둘레 고리의 높이와 반지름(그림 눈금) */
export const A = 1.15;
export const GAP = 0.6;
export const LOW = -1.5;
export const WIDE = 1.45;
export const PERIOD = 6;
/** 가장 클 때의 화살표 길이: 극판 사이의 두 화살표, 전선의 전류, r = A 에서의 자계 */
const [LD, LI, LH] = [0.95, 0.8, 0.85];

const gapScene: SceneFactory<GapParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });

  const plates = [-1, 1].map((k) => {
    const m = mat(P.steel, { metal: 0, rough: 0.85 }).clone();
    const disc = kit.mesh(new THREE.CylinderGeometry(A, A, 0.07, 72), m);
    disc.position.y = k * (GAP + 0.035);
    root.add(disc);
    return { k, m };
  });
  const beads = [-1, 1].map((k) => {
    const ends = k < 0 ? [V(0, -2.35, 0), V(0, -GAP, 0)] : [V(0, GAP, 0), V(0, 2.35, 0)];
    root.add(kit.tube(ends, 0.035, copper, false, 4));
    const b = new Beads(k < 0 ? [ends[0], V(0, -GAP - 0.14, 0)] : [V(0, GAP + 0.14, 0), ends[1]], flow, { n: 7, r: 0.065 });
    root.add(b);
    return b;
  });
  const iArrows = [-1, 1].map(() => { const a = kit.arrow(P.accent, 0.045, 0.24); root.add(a); return a; });

  const loop = new THREE.Mesh(new THREE.TorusGeometry(1, 0.016, 10, 120).rotateX(Math.PI / 2), mat(P.b, { rough: 0.5, glow: 0.2 }));
  root.add(loop);
  const sheet = mat(P.b, { rough: 0.6, opacity: 0.2, side: THREE.DoubleSide });
  const disc = kit.mesh(new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), sheet);
  const bag = turned([[WIDE, LOW], [WIDE, 0], [0, 0]], sheet);
  root.add(disc, bag);
  const h = Array.from({ length: 6 }, () => { const a = kit.arrow(P.b, 0.045, 0.22); root.add(a); return a; });

  // 극판 사이: 전속밀도(가는 화살표)와 변위전류(굵은 화살표)를 번갈아 세운다
  const spots = Array.from({ length: 12 }, (_, i) => { const f = (i * Math.PI) / 6 + 0.13; const r = i % 2 ? 0.92 : 0.56; return V(r * A * Math.cos(f), 0, -r * A * Math.sin(f)); });
  const thin = spots.filter((_, i) => i % 2 === 0).map((at) => { const a = kit.arrow(P.a, 0.026, 0.18); root.add(a); return { at, a }; });
  const thick = spots.filter((_, i) => i % 2).map((at) => { const a = kit.arrow(P.accent, 0.055, 0.26); root.add(a); return { at, a }; });

  const [bare, plus, minus] = [P.steel, P.north, P.south].map((c) => new THREE.Color(c));
  return {
    view: { az: 24, el: 20, dist: 11 },
    object: root,
    labels: [
      { text: '극판', at: [A, GAP + 0.04, 0], off: [22, -8], facing: [1, 0, 0] },
      { text: '전선', at: [0, 2.2, 0], off: [-26, 0] },
    ],
    update(t, p) {
      const q = (t % PERIOD) / PERIOD;
      const [i, c] = [current(q), charge(q)];
      for (const { k, m } of plates) m.color.copy(bare).lerp(k * c < 0 ? plus : minus, 0.75 * Math.abs(c));
      // 구슬이 옮겨 간 거리는 지나간 전하에 비례한다
      for (const b of beads) b.move(0.12 * c);
      iArrows.forEach((a, n) => { const mid = n ? 1.55 : -1.95; a.set3([n ? 0.2 : 0.16, mid - (LI * i) / 2, 0.1], [0, 1, 0], LI * i); });
      const gap = p.mode === 'gap';
      const r = gap ? p.r * A : WIDE;
      const y = gap ? 0 : LOW;
      loop.position.y = y; loop.scale.set(r, 1, r);
      disc.visible = p.mode !== 'bag'; disc.position.y = y; disc.scale.set(r, 1, r);
      bag.visible = p.mode === 'bag';
      const len = LH * i * ringField(gap ? 'gap' : 'wire', r / A);
      h.forEach((a, n) => { const f = (n * Math.PI) / 3 + 0.5; const at = V(r * Math.cos(f), y, -r * Math.sin(f)); a.set3(at, V(...ringWay([at.x, 0, at.z])), len); });
      for (const { at, a } of thin) { a.set3([at.x, (-LD * c) / 2, at.z], [0, 1, 0], LD * c); if (!p.d) a.visible = false; }
      for (const { at, a } of thick) { a.set3([at.x, (-LD * i) / 2, at.z], [0, 1, 0], LD * i); if (!p.d) a.visible = false; }
    },
  };
};
export default gapScene;

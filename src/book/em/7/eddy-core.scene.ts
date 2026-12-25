import { THREE, V } from '../../../stage/kit';
import { Beads, box, heads } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { CORE, eddyLoop } from './skin.math';

export interface EddyCoreParams { /** 철심을 나눈 장수 */ sheets: 1 | 2 | 4 | 8 }
const HALF = 1.1; // 자속 방향으로 잰 철심 길이의 절반
const COUNTS = [1, 2, 4, 8] as const;
const LEVELS = { 1: [0.25, 0.7], 2: [0.2, 0.65], 4: [0.35], 8: [0.35] } as const;
/** 구슬이 오가는 거리(그림의 눈금)와 전류밀도의 비 */
const SWING = 2;
const LONG = 1.5;

const eddyCore: SceneFactory<EddyCoreParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const steel = mat(P.steel, { metal: 0.35, rough: 0.55 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  const path = mat(P.accent, { rough: 0.6, opacity: 0.45 });
  const side = CORE.side;
  const sets = COUNTS.map((n) => {
    const g = new THREE.Group();
    const [fore, back] = [new THREE.Group(), new THREE.Group()];
    const t = side / n;
    const beads: { b: Beads; k: number }[] = [];
    for (let i = 0; i < n; i++) {
      const y = -side / 2 + t * (i + 0.5);
      // 장 사이의 틈은 절연한 자리다
      g.add(box(2 * HALF, t - (n > 1 ? 0.045 : 0), side, steel, [0, y, 0], 0.01));
      for (const level of LEVELS[n]) {
        const loop = eddyLoop(level, t * 0.95, side * 0.97).map(([a, z]) => V(HALF + 0.03, y + a, z));
        const len = loop.reduce((s, q, j) => s + q.distanceTo(loop[(j + 1) % loop.length]), 0);
        // 길을 따라 고르게 본 전류밀도: 길 안의 자속 변화를 둘레로 나눈 값
        const area = Math.abs(loop.reduce((s, q, j) => { const r = loop[(j + 1) % loop.length]; return s + q.y * r.z - r.y * q.z; }, 0)) / 2;
        g.add(kit.tube(loop, n === 8 ? 0.008 : 0.012, path, true, 160));
        const b = new Beads(loop, flow, { n: Math.max(6, Math.round(len / (n === 8 ? 0.3 : 0.34))), r: n === 8 ? 0.032 : 0.045, closed: true });
        g.add(b);
        beads.push({ b, k: (SWING * area) / len / len });
        const size = n === 1 ? 0.3 : n === 2 ? 0.24 : n === 4 ? 0.17 : 0.1;
        for (const at of [24, 72]) {
          const [p, q] = [loop[at - 3], loop[at + 3]];
          fore.add(heads([p, q], flow, [0.5], size));
          back.add(heads([q, p], flow, [0.5], size));
        }
      }
    }
    g.add(fore, back);
    root.add(g);
    return { n, g, fore, back, beads };
  });
  const flux = [-0.55, 0.55].map(() => kit.arrow(P.b, 0.05, 0.24));
  root.add(...flux);
  return {
    view: { az: 52, el: 20, dist: 9.6 },
    object: root,
    labels: [
      { text: '철심 속의 자속', at: [0, side / 2 + 0.3, 0], color: '--ph-b', off: [0, -18] },
      { text: '와전류', at: [HALF, -side / 2, 0.3], color: '--flow', off: [0, 24], facing: [1, 0, 0] },
    ],
    update(t, p) {
      const a = (2 * Math.PI * t) / CORE.period;
      const [b, slope] = [Math.sin(a), Math.cos(a)];
      for (const s of sets) {
        s.g.visible = s.n === p.sheets;
        // 자속이 +x 로 늘 때 와전류는 −x 쪽 자속을 만든다. 구슬은 흐른 전하, 곧 −(자속의 변화)만큼 간다
        for (const { b: beads, k } of s.beads) beads.move(-k * b);
        s.fore.visible = slope < -0.05;
        s.back.visible = slope > 0.05;
      }
      const len = LONG * b;
      flux.forEach((f, i) => { f.set3([-len / 2, side / 2 + 0.28, i ? 0.5 : -0.5], [1, 0, 0], len); f.visible = Math.abs(b) > 0.04; });
    },
  };
};
export default eddyCore;

import { THREE, V } from '../../../stage/kit';
import { heads, ring, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { loopPath, onAxis, pathField, wireField, type Vec } from './current.math';

export interface WireLoopParams { shape: 'wire' | 'loop'; dir: 1 | -1 }
/** 고리의 반지름, 직선 둘레에서 재는 세 거리(그림 눈금) */
export const A = 1.2;
export const RINGS = [0.7, 1.4, 2.1];
/** 전류가 같을 때 자계 화살표의 길이. 직선과 고리에 같은 배율을 쓴다 */
const SCALE = 3.6;
export const wireArrow = (r: number) => SCALE * Math.hypot(...wireField(1, [r, 0, 0]));
export const loopArrow = SCALE * onAxis(1, A, 0);

const wireLoop: SceneFactory<WireLoopParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const line = mat(P.b, { rough: 0.5, glow: 0.2 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });

  const wire = new THREE.Group();
  wire.add(kit.tube([V(0, -2.1, 0), V(0, 0, 0), V(0, 2.1, 0)], 0.07, copper));
  for (const r of RINGS) wire.add(ring(r, line, 0.016));
  // 전류와 자계의 방향마다 화살표를 따로 만들어 둔다
  const wireWay = ([1, -1] as const).map((dir) => {
    const g = new THREE.Group();
    g.add(kit.arrow(P.accent, 0.045, 0.24).set3([0.24, dir * 0.75, 0], [0, dir, 0], 0.9));
    RINGS.forEach((r, i) => {
      for (const deg of [-62, 150]) {
        const f = ((deg + i * 14) * Math.PI) / 180;
        const at: Vec = [r * Math.cos(f), 0, -r * Math.sin(f)];
        g.add(kit.arrow(P.b, 0.04, 0.2).set3(V(...at), V(...wireField(dir, at)), wireArrow(r)));
      }
    });
    wire.add(g);
    return { dir, g };
  });

  const loop = new THREE.Group();
  const around = loopPath(A).map((p) => V(...p));
  loop.add(kit.tube(around.slice(0, -1), 0.07, copper, true, 144));
  const turn = loopPath(A, 48);
  const field = (p: THREE.Vector3, out: THREE.Vector3) => out.set(...pathField(1, turn, [p.x, p.y, p.z]));
  const lines: THREE.Vector3[][] = [];
  for (const start of [0.35, 0.68, 0.94]) {
    // 고리가 만든 면에서 떠나 바깥으로 돌아 다시 면에 닿을 때까지. 아래쪽 절반은 거울에 비친 모습이다
    const up = trace(field, V(start, 0, 0), { step: 0.05, bound: 2.5, stop: (p) => p.y < 0 });
    const down = up.slice(1).map((p) => V(p.x, -p.y, p.z)).reverse();
    for (let k = 0; k < 6; k++) lines.push([...down, ...up].map((p) => p.clone().applyAxisAngle(V(0, 1, 0), (k * Math.PI) / 3)));
  }
  for (const l of lines) loop.add(kit.tube(l, 0.013, line, false, 90));
  const loopWay = ([1, -1] as const).map((dir) => {
    const g = new THREE.Group();
    for (const l of lines) g.add(heads(dir > 0 ? l : [...l].reverse(), line, [0.28, 0.72], 0.15));
    const path = dir > 0 ? around : [...around].reverse();
    g.add(heads(path, flow, [0.06, 0.31, 0.56, 0.81], 0.42));
    g.add(kit.arrow(P.b, 0.055, 0.26).set3([0, 0, 0], [0, dir, 0], loopArrow));
    loop.add(g);
    return { dir, g };
  });
  root.add(wire, loop);

  const tagI = new THREE.Object3D();
  const tagH = new THREE.Object3D();
  root.add(tagI, tagH);
  return {
    view: { az: 24, el: 30, dist: 11 },
    object: root,
    labels: [
      { text: '전류 I', at: tagI, color: '--flow', off: [-40, 4], show: (p) => p.shape === 'wire' },
      { text: '전류 I', at: tagI, color: '--flow', off: [-28, 20], show: (p) => p.shape === 'loop' },
      { text: '자계 H', at: tagH, color: '--ph-b', off: [0, 18], show: (p) => p.shape === 'wire' },
      { text: '자계 H', at: tagH, color: '--ph-b', off: [40, 0], show: (p) => p.shape === 'loop' },
    ],
    update(_, p) {
      wire.visible = p.shape === 'wire';
      loop.visible = p.shape === 'loop';
      for (const w of [...wireWay, ...loopWay]) w.g.visible = w.dir === p.dir;
      if (p.shape === 'wire') { tagI.position.set(0.24, p.dir * 1.2, 0); tagH.position.set(-0.36 * RINGS[2], 0, 0.93 * RINGS[2]); } else { tagI.position.set(-A * 0.5, 0, A * 0.87); tagH.position.set(0, p.dir * loopArrow * 0.9, 0); }
    },
  };
};
export default wireLoop;

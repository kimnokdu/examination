import { THREE, V } from '../../../stage/kit';
import { dim, heads, helix } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import type { Shape } from './shape.math';

export interface ShapeParams { kind: Shape; n: number; coax: number; pair: number }

/** 화면에서의 도선 반지름과 길이 */
const A = { coax: 0.3, pair: 0.08 };
const LEN = 3.4;
/** 솔레노이드의 감긴 길이와 반지름 */
const SOL_LEN = 3;
const SOL_R = 0.6;
/** 왕복 전선의 자력선 고리 반지름. 간격이 좁으면 서로 닿지 않게 줄인다 */
const LOOP = 0.26;
const DIM = { y: -1.7, z: 2.1 };
/** 솔레노이드는 가늘어서 치수선을 코일 가까이에 둔다(멀면 비스듬히 볼 때 옆으로 밀려 보인다) */
const SOL_DIM_Z = 0.8;

const shapes: SceneFactory<ShapeParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  const line = mat(P.b, { rough: 0.5, glow: 0.2 });
  const face = mat(P.b, { opacity: 0.24, side: THREE.DoubleSide });
  const along = (r: number, x0 = -LEN / 2, x1 = LEN / 2) => { const g = new THREE.CylinderGeometry(r, r, x1 - x0, 40).rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, 0, 0); return g; };
  const current = (y: number, z: number, way: 1 | -1, size = 0.22) => heads([V((-way * LEN) / 2, y, z), V((way * LEN) / 2, y, z)], flow, [0.9], size);
  /** x 를 지나는 반지름 r 의 자력선 원. +x 전류를 오른손으로 감는 쪽 */
  const circle = (x: number, y: number, r: number, way: 1 | -1) => {
    const pts = Array.from({ length: 65 }, (_, i) => { const f = way * (i / 64) * 2 * Math.PI; return V(x, y + r * Math.cos(f), r * Math.sin(f)); });
    return [kit.tube(pts, 0.014, line, false, 96), heads(pts, line, [0.12, 0.62], 0.15)];
  };

  // 솔레노이드: 고리 면 S 를 지나는 자속이 N 번 얽힌다
  const sol = new THREE.Group();
  const windings = [100, 150, 200, 250, 300, 350, 400].map((n) => {
    const g = new THREE.Group();
    const wire = helix({ r: SOL_R, len: SOL_LEN, turns: n / 25 }).reverse();
    g.add(kit.tube(wire, 0.035, copper, false, wire.length * 2), heads(wire, flow, [0.1, 0.5, 0.9], 0.24));
    sol.add(g);
    return { n, g };
  });
  for (const [y, z] of [[0, 0], [0.3, 0], [-0.3, 0]]) sol.add(kit.tube([V(-2.2, y, z), V(2.2, y, z)], 0.016, line, false, 2), heads([V(-2.2, y, z), V(2.2, y, z)], line, [0.04, 0.96], 0.18));
  const disk = kit.mesh(new THREE.CircleGeometry(0.58, 48).rotateY(Math.PI / 2), mat(P.b, { opacity: 0.45, side: THREE.DoubleSide }));
  sol.add(disk);

  // 동축선: 두 도체 사이의 네모 면
  const co = new THREE.Group();
  co.add(kit.mesh(along(A.coax), copper), current(0, A.coax + 0.01, 1, 0.3));
  const shell = kit.mesh(new THREE.CylinderGeometry(1, 1, LEN, 48, 1, true).rotateZ(Math.PI / 2), mat(P.copper, { opacity: 0.2, side: THREE.DoubleSide }));
  const gapFace = kit.mesh(new THREE.PlaneGeometry(1, 1), face);
  const back = heads([V(LEN / 2, 0, 0), V(-LEN / 2, 0, 0)], flow, [0.9], 0.26);
  co.add(shell, gapFace, back);
  const coLines = new THREE.Group();
  const coThrough = Array.from({ length: 3 }, () => { const a = kit.arrow(P.b, 0.04, 0.18); co.add(a); return a; });
  co.add(coLines);

  // 왕복 전선: 두 도선 사이의 네모 면
  const two = new THREE.Group();
  const [up, down] = [new THREE.Group(), new THREE.Group()];
  const pairLoops: THREE.Group[] = [];
  for (const [g, way] of [[up, 1], [down, -1]] as const) {
    const loops = [-0.9, 0.9].map((x) => { const l = new THREE.Group(); l.position.x = x; l.add(...circle(0, 0, LOOP, way)); return l; });
    pairLoops.push(...loops);
    g.add(kit.mesh(along(A.pair), copper), current(0, A.pair + 0.01, way), ...loops);
    two.add(g);
  }
  const between = kit.mesh(new THREE.PlaneGeometry(1, 1), face);
  const twoThrough = Array.from({ length: 3 }, () => { const a = kit.arrow(P.b, 0.04, 0.18); two.add(a); return a; });
  two.add(between);
  root.add(sol, co, two);
  // 길이 치수선: 솔레노이드는 감긴 길이, 나머지는 도체의 길이. 위에서 보아도 도체와 겹치지 않게 앞으로 뺀다
  const span = (len: number, z: number) => dim(kit, V(-len / 2, DIM.y, z), V(len / 2, DIM.y, z), P.muted);
  const [short, long] = [span(SOL_LEN, SOL_DIM_Z), span(LEN, DIM.z)];
  // 감긴 길이의 양 끝에서 치수선까지 잇는 가는 선. 어느 쪽에서 보아도 무엇을 잰 것인지 보인다
  for (const x of [-SOL_LEN / 2, SOL_LEN / 2]) short.add(kit.tube([V(x, -SOL_R, 0), V(x, DIM.y, SOL_DIM_Z)], 0.008, mat(P.muted), false, 2));
  root.add(short, long);

  const [tagA, tagB] = [new THREE.Object3D(), new THREE.Object3D()];
  root.add(tagA, tagB);
  let made = 0;

  return {
    view: { az: -28, el: 18, dist: 11.5, target: [0, -0.45, 0] },
    object: root,
    labels: [
      { text: '길이 l', at: [0, DIM.y, SOL_DIM_Z], color: '--muted', off: [0, 14], show: (p) => p.kind === 'solenoid' },
      { text: '길이 l', at: [0, DIM.y, DIM.z], color: '--muted', off: [0, 14], show: (p) => p.kind !== 'solenoid' },
      { text: '면 S', at: tagA, color: '--ph-b', show: (p) => p.kind === 'solenoid', off: [0, -16] },
    ],
    update(_t, p) {
      sol.visible = p.kind === 'solenoid';
      co.visible = p.kind === 'coax';
      two.visible = p.kind === 'pair';
      short.visible = p.kind === 'solenoid';
      long.visible = p.kind !== 'solenoid';
      for (const w of windings) w.g.visible = w.n === p.n;
      tagA.position.set(0, 0.6, 0);
      const b = A.coax * p.coax;
      shell.scale.set(1, b, b);
      back.position.set(0, b, 0);
      gapFace.scale.set(LEN, b - A.coax, 1);
      gapFace.position.y = (A.coax + b) / 2;
      if (made !== b) {
        made = b;
        for (const c of [...coLines.children]) { coLines.remove(c); (c as THREE.Mesh).geometry.dispose(); }
        for (const x of [-1.2, 0, 1.2]) coLines.add(...circle(x, 0, (A.coax + b) / 2, 1));
      }
      // 속 도체의 전류가 +x 이면 위쪽 면에서 자계는 +z
      const mid = (A.coax + b) / 2;
      coThrough.forEach((a, i) => a.set3([(i - 1) * 1.2 + 0.6, mid, -0.3], [0, 0, 1], 0.6));
      const D = A.pair * p.pair;
      up.position.y = D / 2;
      down.position.y = -D / 2;
      for (const l of pairLoops) l.scale.setScalar(Math.min(1, (0.36 * D) / LOOP));
      between.scale.set(LEN, Math.max(0.01, D - 2 * A.pair), 1);
      // 위 도선 +x, 아래 도선 −x 이면 사이의 자계는 −z
      twoThrough.forEach((a, i) => a.set3([(i - 1) * 0.9, 0, 0.3], [0, 0, -1], 0.6));
    },
  };
};
export default shapes;

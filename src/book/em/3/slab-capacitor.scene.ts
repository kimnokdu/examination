import { THREE, V } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { marks, slab, type Mode } from './slab.math';

export interface SlabParams {
  /** 유전체가 들어간 비율 0~1 */
  f: number;
  mode: Mode;
}

/** 판의 너비(밀어 넣는 쪽), 깊이, 두 판 사이 */
const [W, D, G] = [4, 2.2, 1.2];
/** 넣기 전 전계 화살표의 길이 */
const LEN = 1.05;

/** x0~x1 의 넓이에 알 n 개를 고르게 놓는 자리 */
function spread(n: number, x0: number, x1: number): [number, number][] {
  if (n <= 0) return [];
  const w = x1 - x0;
  const rows = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * D) / Math.max(w, 0.2)))));
  const out: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    const k = Math.floor((n * (r + 1)) / rows) - Math.floor((n * r) / rows);
    for (let i = 0; i < k; i++) out.push([x0 + ((i + 0.5) * w) / k, -D / 2 + ((r + 0.5) * D) / rows]);
  }
  return out;
}

/** 두 판, 옆에서 들어오는 유전체, 판의 진전하와 유전체 겉의 분극전하, 판 사이의 전계 */
const slabCapacitor: SceneFactory<SlabParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const plate = mat(P.steel, { metal: 0.2, rough: 0.6, opacity: 0.38 });
  // 판의 테두리: 비치는 판의 모양이 또렷하게
  const rim = mat(P.muted, { rough: 0.6 });
  for (const y of [G / 2 + 0.1, -G / 2 - 0.1]) root.add(kit.tube([V(-W / 2, y, -D / 2 - 0.1), V(0, y, -D / 2 - 0.1), V(W / 2, y, -D / 2 - 0.1)], 0.018, rim, false, 4), kit.tube([V(-W / 2, y, D / 2 + 0.1), V(0, y, D / 2 + 0.1), V(W / 2, y, D / 2 + 0.1)], 0.018, rim, false, 4), ...[-W / 2, W / 2].map((x) => kit.tube([V(x, y, -D / 2 - 0.1), V(x, y, 0), V(x, y, D / 2 + 0.1)], 0.018, rim, false, 4)));
  root.add(box(W, 0.1, D + 0.2, plate, [0, G / 2 + 0.05, 0]), box(W, 0.1, D + 0.2, plate, [0, -G / 2 - 0.05, 0]));
  const block = box(W, G - 0.04, D, mat(P.accent, { opacity: 0.22, rough: 0.8 }));
  root.add(block);

  const cloud = (color: string, r: number) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), mat(color, { rough: 0.45, metal: 0, glow: 0.2 }), 100);
    m.frustumCulled = false;
    root.add(m);
    return m;
  };
  const free = { up: cloud(P.north, 0.075), down: cloud(P.south, 0.075) };
  const bound = { up: cloud(P.south, 0.042), down: cloud(P.north, 0.042) };

  // 전계: 판의 앞쪽에 세운다. 유전체에 가리지 않는다
  const spots = [-1.5, -0.5, 0.5, 1.5];
  const arrows = spots.map(() => { const a = kit.arrow(P.text, 0.05, 0.22); root.add(a); return a; });

  // 왼쪽의 전원과 도선. 떼면 가운데가 끊긴다
  const wire = mat(P.copper, { metal: 0.5, rough: 0.4 });
  const [wx, top] = [-W / 2 - 0.8, G / 2 + 0.05];
  const stubs = new THREE.Group();
  for (const s of [1, -1]) stubs.add(kit.tube([V(-W / 2, s * top, 0), V(wx, s * top, 0), V(wx, s * 0.34, 0)], 0.04, wire, false, 24));
  const source = new THREE.Group();
  for (const [y, w] of [[0.1, 0.62], [-0.1, 0.34]]) source.add(box(w, 0.06, 0.12, mat(P.text), [wx, y, 0], 0));
  source.add(kit.tube([V(wx, 0.34, 0), V(wx, 0.1, 0)], 0.04, wire, false, 2), kit.tube([V(wx, -0.34, 0), V(wx, -0.1, 0)], 0.04, wire, false, 2));
  root.add(stubs, source);

  const m4 = new THREE.Matrix4();
  const put = (mesh: THREE.InstancedMesh, list: [number, number][], y: number) => {
    mesh.count = list.length;
    list.forEach(([x, z], i) => mesh.setMatrixAt(i, m4.makeTranslation(x, y, z)));
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    view: { az: 10, el: 22, dist: 13.6, target: [1.35, 0, 0] },
    object: root,
    labels: [
      { text: '+판', at: [-1.5, G / 2 + 0.6, 0], color: '--pole-n' },
      { text: '−판', at: [-1.2, -G / 2 - 0.95, 0], color: '--pole-s' },
      { text: '유전체', at: block, off: [0, -58], color: '--accent' },
      { text: '전원', at: [wx, -G / 2 - 0.95, 0], off: [-12, 16], show: (p) => p.mode === 'V' },
      { text: '전원 뗌', at: [wx, -G / 2 - 0.95, 0], off: [-12, 16], show: (p) => p.mode === 'Q' },
    ],
    update(_, p) {
      const edge = W / 2 - W * p.f;
      block.position.x = edge + W / 2;
      const n = marks(p.f, p.mode);
      const sheet = [...spread(n.empty, -W / 2, edge), ...spread(n.filled, edge, W / 2)];
      put(free.up, sheet, G / 2 - 0.085);
      put(free.down, sheet, -G / 2 + 0.085);
      const inner = spread(n.bound, edge, W / 2);
      put(bound.up, inner, G / 2 - 0.22);
      put(bound.down, inner, -G / 2 + 0.22);
      const len = LEN * slab(p.f, p.mode).E;
      arrows.forEach((a, i) => a.set3([spots[i], len / 2, D / 2 + 0.3], [0, -1, 0], len));
      source.visible = p.mode === 'V';
    },
  };
};
export default slabCapacitor;

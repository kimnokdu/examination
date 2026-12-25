import { THREE, V } from '../../../stage/kit';
import { box, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { pulled } from './energy.math';

export interface PullParams {
  /** 면전하밀도(처음의 배, 1~2) */
  s: number;
  /** 간격(처음의 배, 1~3) */
  k: number;
}

/** 판의 너비와 깊이, 처음 간격, 아래 판의 안쪽 면 높이, 힘 1배의 화살표 길이 */
export const PULL = { W: 3.4, D: 2, gap: 0.7, low: -1.2, force: 0.5 };
const MAX = 16;

/** 마주 선 두 판의 전하, 사이의 전계, 서로 당기는 힘 */
const platePull: SceneFactory<PullParams> = (kit) => {
  const { P, mat } = kit;
  const { W, D, gap, low } = PULL;
  const root = new THREE.Group();
  const plate = mat(P.steel, { metal: 0.2, rough: 0.6, opacity: 0.45 });
  const top = box(W, 0.12, D, plate);
  const bottom = box(W, 0.12, D, plate, [0, low - 0.06, 0]);
  root.add(top, bottom);
  // 전계가 차 있는 곳
  const space = veil(kit, new THREE.BoxGeometry(W, 1, D), P.accent, 0.1);
  root.add(space);

  const many = (geo: THREE.BufferGeometry, color: string) => {
    const m = new THREE.InstancedMesh(geo, mat(color, { rough: 0.5, glow: 0.2 }), MAX);
    m.frustumCulled = false;
    root.add(m);
    return m;
  };
  const plus = many(new THREE.SphereGeometry(0.075, 12, 10), P.north);
  const minus = many(new THREE.SphereGeometry(0.075, 12, 10), P.south);
  const lines = many(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), P.text);
  const heads = many(new THREE.ConeGeometry(0.06, 0.15, 10).rotateX(Math.PI), P.text);
  const up = kit.arrow(P.force, 0.07, 0.26);
  const down = kit.arrow(P.force, 0.07, 0.26);
  root.add(up, down);
  // 치수선: 위아래 끝의 짧은 가로줄과 그 사이의 세로줄
  const ink = mat(P.text);
  const post = box(0.03, 1, 0.03, ink, [-W / 2 - 0.3, 0, D / 2], 0);
  const ticks = [0, 1].map(() => box(0.22, 0.03, 0.03, ink, [-W / 2 - 0.3, low, D / 2], 0));
  root.add(post, ...ticks);
  const at = { top: new THREE.Object3D(), up: new THREE.Object3D(), down: new THREE.Object3D(), d: new THREE.Object3D() };
  root.add(...Object.values(at));

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  return {
    view: { az: 20, el: 14, dist: 13.6, target: [0, -0.15, 0] },
    object: root,
    labels: [
      // 뒤로 돌아가면 흐려진다. 뒤 모서리는 화면에서 다른 판의 높이에 놓여 그 판의 이름으로 읽힌다
      { text: '+Q', at: at.top, color: '--pole-n', off: [20, -8], facing: [1, 0, 1] },
      { text: '−Q', at: [W / 2, low - 0.06, D / 2], color: '--pole-s', off: [20, 12], facing: [1, 0, 1] },
      { text: 'F', at: at.down, color: '--force', off: [14, 0] },
      { text: 'F', at: at.up, color: '--force', off: [14, 0] },
      { text: 'd', at: at.d, off: [-12, 0] },
    ],
    update(_, p) {
      const g = gap * p.k;
      const high = low + g;
      top.position.y = high + 0.06;
      space.scale.y = g;
      space.position.y = low + g / 2;
      const { lines: n, force } = pulled(p.s, p.k);
      const cols = n / 2;
      for (const m of [plus, minus, lines, heads]) m.count = n;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + ((Math.floor(i / 2) + 0.5) * W) / cols;
        const z = -D / 2 + (((i % 2) + 0.5) * D) / 2;
        plus.setMatrixAt(i, m4.makeTranslation(x, high - 0.05, z));
        minus.setMatrixAt(i, m4.makeTranslation(x, low + 0.05, z));
        lines.setMatrixAt(i, m4.compose(V(x, low + g / 2, z), q, V(1, g - 0.1, 1)));
        heads.setMatrixAt(i, m4.makeTranslation(x, low + g / 2, z));
      }
      for (const m of [plus, minus, lines, heads]) m.instanceMatrix.needsUpdate = true;
      // 힘은 판의 바깥쪽에서 그려, 촉이 아닌 꼬리가 판에 닿는다
      const len = PULL.force * force;
      down.set3([0, high + 0.14 + len, 0], [0, -1, 0], len);
      up.set3([0, low - 0.14 - len, 0], [0, 1, 0], len);
      at.down.position.set(0, high + 0.14 + len / 2, 0);
      at.up.position.set(0, low - 0.14 - len / 2, 0);
      at.top.position.set(W / 2, high + 0.06, D / 2);
      at.d.position.set(-W / 2 - 0.3, low + g / 2, D / 2);
      post.scale.y = g;
      post.position.y = low + g / 2;
      ticks[1].position.y = high;
    },
  };
};
export default platePull;

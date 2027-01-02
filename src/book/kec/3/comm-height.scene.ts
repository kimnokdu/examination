import { THREE, V, type Kit } from '../../../stage/kit';
import { box, person, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { height, powerHeight, SPOTS, type Line, type Spot } from './comm.math';

export interface CommHeightParams {
  line: Line;
  eased: boolean;
}

/** 1 m 의 길이 */
const S = 0.36;
/** 보도교 바닥의 높이 [m]. 규정 값이 아니라 그림이 고른 값이다 */
const DECK = 2.5;
const X = [-2.55, -0.85, 0.85, 2.55];
const DEPTH = 1.7;
/** 옆(90°, 270°)에서도 네 칸의 이름표가 갈리도록 칸을 앞뒤로 어긋나게 놓는다 */
const Z = [-1.8, -0.6, 0.6, 1.8];

export default function commHeight(k: Kit): Scene3D<CommHeightParams> {
  const { P } = k;
  const g = new THREE.Group();
  g.add(box(7.0, 0.06, DEPTH + Z[3] - Z[0], k.mat(P.muted, { opacity: 0.18 }), [0, -0.05, 0], 0));
  g.add(box(1.3, 0.02, DEPTH, k.mat(P.iron, { rough: 1 }), [X[0], 0, Z[0]], 0));
  g.add(box(0.05, 0.022, DEPTH * 0.8, k.mat(P.paint), [X[0], 0.002, Z[0]], 0));
  const rail = 0.07;
  for (let i = -4; i <= 3; i++) g.add(box(1.0, 0.03, 0.09, k.mat(P.iron), [X[1], 0.015, Z[1] + i * 0.25], 0));
  for (const dx of [-0.3, 0.3]) g.add(box(0.06, 0.05, DEPTH, k.mat(P.steel, { metal: 0.8 }), [X[1] + dx, 0.05, Z[1]], 0));
  const deck = DECK * S;
  const concrete = k.mat(P.iron, { rough: 0.85, metal: 0 });
  g.add(box(1.1, 0.1, 1.5, concrete, [X[2], deck - 0.05, Z[2]], 0));
  for (const z of [-0.6, 0.6]) g.add(box(0.16, deck - 0.1, 0.16, concrete, [X[2], (deck - 0.1) / 2, Z[2] + z], 0));
  const man = person(k, 1.7 * S);
  man.position.set(X[3], 0, Z[3] + 0.5);
  g.add(man);

  const commMat = k.mat(P.text, { metal: 0, rough: 0.7 });
  const ghostMat = k.mat(P.copper, { opacity: 0.65 });
  const dimMat = k.mat(P.accent);
  const base = [0, rail, deck, 0];
  const bays = X.map((x, i) => {
    // 통신선(굵은 줄)과, 값이 다를 때만 보이는 전력선의 높이(가는 구리색 줄)
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 10).rotateZ(Math.PI / 2), commMat);
    const ghost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.4, 8).rotateZ(Math.PI / 2), ghostMat);
    const dim = struts([[V(0, 0, 0), V(0, 1, 0)]], 0.014, dimMat, 6);
    const feet = [0, 1].map(() => new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.02), dimMat));
    wire.position.set(x, 0, Z[i]);
    ghost.position.set(x, 0, Z[i]);
    dim.position.set(x, base[i], Z[i] + 0.2);
    for (const f of feet) f.position.set(x, base[i], Z[i] + 0.2);
    const value = new THREE.Object3D();
    const top = new THREE.Object3D();
    const under = new THREE.Object3D();
    value.position.set(x, 0, Z[i] + 0.2);
    top.position.set(x, 0, Z[i]);
    // 전력선의 이름표는 옆 칸의 통신선에 붙어 보이지 않게 도로는 왼쪽, 보도교는 오른쪽으로 비킨다
    under.position.set(x + [-0.5, 0, 0.45, 0][i], 0, Z[i]);
    g.add(wire, ghost, dim, value, top, under, ...feet);
    return { wire, ghost, dim, feet, value, top, under };
  });

  const differs = (p: CommHeightParams, s: Spot) => !p.eased && height(p.line, s) !== powerHeight(p.line, s);
  const NAMES = (p: CommHeightParams): Record<Spot, string> => ({ road: p.line === 'own' ? '도로' : '도로 횡단', rail: '철도', bridge: '보도교', other: '그 밖' });
  const text = (i: number) => (_t: number, p: CommHeightParams) => `${NAMES(p)[SPOTS[i]]} ${height(p.line, SPOTS[i], p.eased)} m`;

  return {
    view: { az: 12, el: 8, dist: 12.5, target: [0, 1.25, 0] },
    object: g,
    update(_t, p) {
      SPOTS.forEach((spot, i) => {
        const h = height(p.line, spot, p.eased) * S;
        const b = bays[i];
        b.wire.position.y = base[i] + h;
        b.ghost.visible = differs(p, spot);
        b.ghost.position.y = base[i] + powerHeight(p.line, spot) * S;
        b.dim.scale.y = h;
        b.feet[1].position.y = base[i] + h;
        // 옆에서 보면 네 칸이 겹치므로 이름표의 높이를 칸마다 다르게 둔다
        b.value.position.y = base[i] + h * [0.6, 0.3, 0.45, 0.8][i];
        b.top.position.y = base[i] + h;
        b.under.position.y = b.ghost.position.y;
      });
    },
    labels: [
      ...bays.map((b, i) => ({ text: text(i), at: b.value })),
      // 철도 칸에는 전력선 줄이 나오지 않으므로 통신선의 이름을 그 줄에 붙인다
      { text: '통신선', at: bays[1].top, off: [0, -16] as [number, number] },
      // 전력선 줄마다 "전력선"과 값을 적는다. 통신선보다 위의 줄은 위에, 아래의 줄은 아래에 두어 줄을 덮지 않는다
      ...SPOTS.flatMap((spot, i) => ([-20, 15] as const).map((dy) => ({
        text: (_t: number, p: CommHeightParams) => `전력선 ${powerHeight(p.line, spot)} m`, at: bays[i].under, off: [0, dy] as [number, number], color: '--m-copper',
        show: (p: CommHeightParams) => differs(p, spot) && (dy < 0) === (powerHeight(p.line, spot) > height(p.line, spot)),
      }))),
    ],
  };
}

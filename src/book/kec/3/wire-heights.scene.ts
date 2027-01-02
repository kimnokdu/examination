import { THREE, V, type Kit } from '../../../stage/kit';
import { box, person, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { height, KV, type Place, type Volt } from './heights.math';

export interface HeightParams {
  volt: Volt;
  other: 'field' | 'hill';
}

/** 1 m 의 길이 */
export const S = 0.34;
/** 보도교 바닥의 높이 [m]. 규정 값이 아니라 그림이 고른 값이다 */
const DECK = 3;
const X = [-2.55, -0.85, 0.85, 2.55];
const DEPTH = 2.2;

export default function wireHeights(k: Kit): Scene3D<HeightParams> {
  const { P } = k;
  const g = new THREE.Group();
  const ground = k.mat(P.muted, { opacity: 0.18 });
  g.add(box(7.0, 0.06, DEPTH, ground, [0, -0.05, 0], 0));
  // 도로
  g.add(box(1.3, 0.02, DEPTH, k.mat(P.iron, { rough: 1 }), [X[0], 0, 0], 0));
  g.add(box(0.05, 0.022, DEPTH * 0.8, k.mat(P.paint), [X[0], 0.002, 0], 0));
  // 철도: 침목과 레일. 높이는 레일 윗면에서 잰다
  const rail = 0.07;
  for (let i = -4; i <= 4; i++) g.add(box(1.0, 0.03, 0.09, k.mat(P.iron), [X[1], 0.015, i * 0.25], 0));
  for (const dx of [-0.3, 0.3]) g.add(box(0.06, 0.05, DEPTH, k.mat(P.steel, { metal: 0.8 }), [X[1] + dx, 0.05, 0], 0));
  // 횡단보도교
  const deck = DECK * S;
  const concrete = k.mat(P.iron, { rough: 0.85, metal: 0 });
  g.add(box(1.1, 0.1, 1.5, concrete, [X[2], deck - 0.05, 0], 0));
  for (const z of [-0.6, 0.6]) g.add(box(0.16, deck - 0.1, 0.16, concrete, [X[2], (deck - 0.1) / 2, z], 0));
  // 산지: 언덕 대신 지표를 덮은 낮은 둔덕
  const mound = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.35, 16), k.mat(P.iron, { rough: 1 }));
  mound.position.set(X[3] + 0.3, 0.17, -0.6);
  g.add(mound);
  const man = person(k, 1.7 * S);
  man.position.set(X[3] - 0.45, 0, 0.5);
  g.add(man);

  const wireMat = k.mat(P.copper, { metal: 0.7, rough: 0.35 });
  const dimMat = k.mat(P.accent);
  const base = [0, rail, deck, 0];
  const bays = X.map((x, i) => {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 10).rotateZ(Math.PI / 2), wireMat);
    const dim = struts([[V(0, 0, 0), V(0, 1, 0)]], 0.014, dimMat, 6);
    const feet = [new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.02), dimMat), new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.02), dimMat)];
    wire.position.x = x;
    dim.position.set(x, base[i], 0.2);
    feet[0].position.set(x, base[i], 0.2);
    feet[1].position.set(x, base[i], 0.2);
    const value = new THREE.Object3D();
    const top = new THREE.Object3D();
    value.position.set(x, 0, 0.2);
    top.position.set(x, 0, 0);
    g.add(wire, dim, value, top, ...feet);
    return { wire, dim, feet, value, top };
  });

  const places = (other: 'field' | 'hill'): Place[] => ['road', 'rail', 'bridge', other];
  const NAMES: Record<Place, string> = { road: '도로', rail: '철도', bridge: '보도교', field: '그 밖', hill: '산지' };
  const text = (i: number) => (_t: number, p: HeightParams) => `${NAMES[places(p.other)[i]]} ${height(KV[p.volt], places(p.other)[i])} m`;

  return {
    view: { az: 12, el: 8, dist: 12.5, target: [0, 1.75, 0] },
    object: g,
    update(_t, p) {
      places(p.other).forEach((place, i) => {
        const h = height(KV[p.volt], place) * S;
        const b = bays[i];
        b.wire.position.y = base[i] + h;
        b.dim.scale.y = h;
        b.feet[1].position.y = base[i] + h;
        // 옆에서 보면 네 칸이 겹치므로 이름표의 높이를 칸마다 다르게 둔다(보도교는 전선 위)
        b.value.position.y = i === 2 ? base[i] + h + 0.65 * S : base[i] + h * [0.62, 0.32, 0, 0.78][i];
        b.top.position.y = base[i] + h;
      });
      mound.visible = p.other === 'hill';
    },
    labels: [
      ...bays.map((b, i) => ({ text: text(i), at: b.value })),
      { text: '전선', at: bays[0].top, off: [0, -16] },
    ],
  };
}

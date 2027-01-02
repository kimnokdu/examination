import { THREE, V, type Kit } from '../../../stage/kit';
import { box, person, struts, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { fenceOk, minDistance } from './equipment.math';

export interface FenceParams {
  kv: number;
  h: number;
  x: number;
}

/** 1 m 의 길이 */
const S = 0.5;
/** 울타리에서 m 미터 안쪽의 x 좌표 */
const at = (m: number) => (m - 3.5) * S;
/** 충전부분(부싱 꼭대기)의 높이. 규정 값이 아니라 그림이 고른 값이다 */
const LIVE = 3.2;

export default function fenceGap(k: Kit): Scene3D<FenceParams> {
  const { P } = k;
  const g = new THREE.Group();
  g.add(box(6.6, 0.05, 2.4, k.mat(P.muted, { opacity: 0.18 }), [at(3.7), -0.04, 0], 0));

  // 울타리: 높이는 통째로 늘인다
  const steel = k.mat(P.steel, { metal: 0.6 });
  const posts = [-1.1, -0.55, 0, 0.55, 1.1].map((z) => [V(0, 0, z), V(0, 1, z)] as const);
  const rails = [0.16, 0.5, 0.84, 1].map((y) => [V(0, y, -1.1), V(0, y, 1.1)] as const);
  const fence = new THREE.Group();
  fence.add(struts([...posts, ...rails], 0.022, steel, 8));
  fence.position.x = at(0);
  g.add(fence);
  const man = person(k, 1.7 * S);
  man.position.set(at(-1), 0, 0.4);
  g.add(man);

  // 변압기: 충전부분은 왼쪽 부싱의 꼭대기다. 외함은 충전부분이 아니다
  const tr = new THREE.Group();
  tr.add(box(0.6, 0.9, 0.7, k.mat(P.iron, { rough: 0.6 }), [0.22, 0.45, -0.1]));
  const bushing = turned([[0.07, 0.9], [0.11, 1.0], [0.06, 1.08], [0.1, 1.18], [0.05, 1.28], [0.08, 1.38], [0.035, LIVE * S]], k.mat(P.paint, { rough: 0.4 }), 24);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), k.mat(P.copper, { metal: 0.7, rough: 0.35 }));
  tip.position.y = LIVE * S;
  const danger = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), k.mat(P.north, { opacity: 0.35 }));
  danger.position.y = LIVE * S;
  tr.add(bushing, tip, danger);
  g.add(tr);

  const zone = box(1, 0.02, 2.2, k.mat(P.north, { opacity: 0.25 }), [0, 0.005, 0], 0);
  const edge = box(0.025, 0.05, 2.2, k.mat(P.north), [0, 0.02, 0], 0);
  g.add(zone, edge);

  const dimMat = k.mat(P.accent);
  const up = struts([[V(0, 0, 0), V(0, 1, 0)]], 0.018, dimMat, 6);
  up.position.set(at(0), 0, 1.25);
  const across = struts([[V(0, 0, 0), V(1, 0, 0)]], 0.018, dimMat, 6);
  const feet = [0, 1].map(() => new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.025), dimMat));
  // 거리 치수선의 끝에서 충전부분까지 잇는 보조선
  const guide = struts([[V(0, 0, 0), V(0, 0, -1.25)]], 0.008, dimMat, 6);
  g.add(up, across, guide, ...feet);

  const mark = (name: string) => { const o = new THREE.Object3D(); o.name = name; g.add(o); return o; };
  const [hAt, xAt, liveAt, edgeAt] = [mark('h'), mark('x'), mark('live'), mark('edge')];

  return {
    view: { az: 10, el: 12, dist: 9.8, target: [0.1, 0.8, 0] },
    object: g,
    update(_t, p) {
      const need = minDistance(p.kv, p.h);
      const ok = fenceOk(p.kv, p.h, p.x);
      fence.scale.y = p.h * S;
      tr.position.x = at(p.x);
      danger.visible = !ok;
      zone.scale.x = need * S;
      zone.position.x = at(need / 2);
      edge.position.x = at(need);
      up.scale.y = p.h * S;
      // 거리 치수선은 울타리 윗단 높이에 눕힌다
      across.position.set(at(0), p.h * S, 1.25);
      across.scale.x = p.x * S;
      feet[0].position.set(at(0), p.h * S, 1.25);
      feet[1].position.set(at(p.x), p.h * S, 1.25);
      guide.position.set(at(p.x), p.h * S, 1.25);
      hAt.position.set(at(0), (p.h * S) / 2, 1.5);
      xAt.position.set(at(p.x / 2), p.h * S, 1.25);
      liveAt.position.set(at(p.x), LIVE * S, 0);
      edgeAt.position.set(at(need), 0, 0);
    },
    labels: [
      { text: (_t, p) => `울타리 ${p.h.toFixed(1)} m`, at: hAt },
      { text: (_t, p) => `거리 ${p.x.toFixed(1)} m`, at: xAt, off: [0, -14] },
      { text: '충전부분', at: liveAt, off: [0, -18] },
      { text: (_t, p) => `${minDistance(p.kv, p.h)} m 선`, at: edgeAt, off: [0, 16] },
    ],
  };
}

import { THREE, V, type Kit } from '../../../stage/kit';
import { box, dim, person, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { FENCE } from './special.math';

/** 장면 번호: 0 전체, 1 전원, 2 전선, 3 수목, 4 표시, 5 접지 */
export interface FenceParams { focus: number }

const POSTS = [-2.2, 0, 2.2];
const WIRES = [0.6, 1.05];
/** 기둥 앞면에서 전선까지는 보이게 키운다 */
const GAP = 0.16;
const POST = 0.06;

export default function scene(kit: Kit): Scene3D<FenceParams> {
  const root = new THREE.Group();
  const wood = kit.mat(kit.P.iron, { rough: 0.9, metal: 0 });
  const copper = kit.mat(kit.P.copper, { metal: 0.7, rough: 0.35 });
  const porcelain = kit.mat(kit.P.paint, { rough: 0.35, metal: 0 });
  const grey = kit.mat(kit.P.steel, { rough: 0.6, metal: 0.4 });
  const leaf = kit.mat('#7f9a62', { rough: 0.9, metal: 0, opacity: 0.75 });
  const yellow = kit.mat('#ffd43b', { rough: 0.7, metal: 0 });
  const ground = kit.mat(kit.P.muted, { rough: 1, metal: 0 });
  // 지표면
  root.add(struts([-0.9, 1.1].map((z) => [V(-3.6, 0, z), V(3.2, 0, z)] as const), 0.012, ground));
  for (const x of POSTS) {
    root.add(box(2 * POST, 1.25, 2 * POST, wood, [x, 0.625, 0], 0.02));
    for (const y of WIRES) root.add(struts([[V(x, y, POST), V(x, y, POST + GAP)]], 0.035, porcelain, 12));
  }
  const front = POST + GAP;
  root.add(struts(WIRES.map((y) => [V(POSTS[0], y, front), V(2.6, y, front)] as const), 0.016, copper));
  // 전원장치와 전용 개폐기
  root.add(box(0.42, 0.5, 0.3, grey, [-3.1, 0.6, 0]), box(0.08, 0.35, 0.08, wood, [-3.1, 0.18, 0]), box(0.2, 0.24, 0.16, grey, [-3.1, 1.15, 0]));
  root.add(struts([[V(-3.1, 1.03, 0), V(-3.1, 0.85, 0)], [V(-2.89, 0.8, 0), V(POSTS[0], WIRES[1], front)], [V(-3.1, 1.27, 0), V(-3.6, 1.45, 0)]], 0.012, copper));
  // 접지: 전원장치의 접지극과 다른 접지계통의 접지극
  const electrodes = [-3.1, -1.1];
  for (const x of electrodes) root.add(struts([[V(x, 0.05, -0.35), V(x, -0.6, -0.35)]], 0.035, copper));
  // 보호도체는 녹색-노란색 마디로 그린다
  const [from, to] = [V(-3.1, 0.35, -0.1), V(-3.1, 0.05, -0.35)];
  for (let i = 0; i < 6; i++) root.add(struts([[from.clone().lerp(to, i / 6), from.clone().lerp(to, (i + 1) / 6)]], 0.018, kit.mat(i % 2 ? '#ffd43b' : '#2f9e44')));
  // 수목: 전선에서 0.3 m
  const R = 0.35;
  const cz = front + FENCE.near + R;
  // 잎 뭉치 넷. 전선 쪽으로 가장 나온 것이 첫째이고 나머지는 그 뒤에 머문다
  for (const [x, y, z, r] of [[1.1, WIRES[1], cz, R], [0.83, 0.88, cz + 0.05, 0.27], [1.38, 0.93, cz + 0.08, 0.27], [1.12, 1.36, cz + 0.06, 0.26]]) {
    const ball = kit.mesh(new THREE.SphereGeometry(r, 24, 18), leaf);
    ball.position.set(x, y, z);
    root.add(ball);
  }
  root.add(struts([[V(1.1, 0, cz), V(1.1, WIRES[1] - R * 0.6, cz)]], 0.06, wood));
  // 위험표시판 200 mm × 100 mm 를 키워 그린다
  const sign = box(0.6, 0.3, 0.03, yellow, [-0.8, WIRES[1] - 0.17, front], 0);
  root.add(sign);
  const walker = person(kit, 1.7);
  walker.position.set(2.7, 0, 0.9);
  root.add(walker);

  const dims = {
    post: dim(kit, V(POSTS[1], WIRES[0] - 0.12, POST), V(POSTS[1], WIRES[0] - 0.12, front)),
    near: dim(kit, V(1.1, WIRES[1], front), V(1.1, WIRES[1], front + FENCE.near)),
    earth: dim(kit, V(electrodes[0], -0.75, -0.35), V(electrodes[1], -0.75, -0.35)),
  };
  root.add(...Object.values(dims));

  const on = (n: number) => (p: FenceParams) => p.focus === n;
  const labels: Label<FenceParams>[] = [
    { text: '지표면', at: [2.4, 0, 1.1], show: on(0), off: [0, 14] },
    { text: '나전선(충전)', at: [0.6, WIRES[1], front], show: on(0), off: [0, -20] },
    { text: '수목', at: [1.1, 1.62, cz + 0.06], show: on(0), off: [0, -14] },
    { text: '전원장치', at: [-3.1, 0.6, 0.16], show: on(0), off: [0, 30] },
    { text: '전원 250 V 이하', at: [-3.1, 0.6, 0.16], show: on(1), off: [30, 34] },
    { text: '전용 개폐기', at: [-3.1, 1.2, 0.1], show: on(1), off: [34, -22] },
    { text: `경동선 지름 ${FENCE.dia} mm 이상`, at: [0.5, WIRES[1], front], show: on(2), off: [0, -22] },
    { text: `기둥과 ${FENCE.post} mm 이상`, at: [0, WIRES[0] - 0.12, POST + GAP / 2], show: on(2), off: [62, 26] },
    { text: `수목과 ${FENCE.near} m 이상`, at: [1.1, WIRES[1], front + FENCE.near / 2], show: on(3), off: [0, -30] },
    { text: '위험표시판', at: sign, show: on(4), off: [0, -34] },
    { text: '노란 바탕, 검은 글자', at: sign, show: on(4), off: [0, 36] },
    { text: `접지극 사이 ${FENCE.earth} m 이상`, at: [-2.1, -0.75, -0.35], show: on(5), off: [0, 18] },
    { text: '전원장치의 접지', at: [-3.9, -0.3, -0.35], show: on(5), off: [0, 0] },
    { text: '다른 접지계통', at: [-0.3, -0.3, -0.35], show: on(5), off: [0, 0] },
  ];

  return {
    view: { az: 22, el: 20, dist: 13, target: [-0.2, 0.5, 0] },
    object: root,
    labels,
    update(_, p) {
      dims.post.visible = p.focus === 2;
      dims.near.visible = p.focus === 3;
      dims.earth.visible = p.focus === 5;
    },
  };
}

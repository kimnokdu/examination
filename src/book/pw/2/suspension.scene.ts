import { THREE, V, type Kit } from '../../../stage/kit';
import { box, ring, struts, turned } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { CAP_TOP, center, PITCH, PROFILE, VIEWS, type SuspensionParams } from './suspension.math';

type Part = keyof typeof PROFILE;
const NAME: Record<Part, string> = { shell: '갓', cap: '캡', pin: '핀', inner: '시멘트', outer: '시멘트' };

/** 전선은 x, 완금은 그와 직각인 z 로 놓인다. 탑은 뒤(−z)에 있다 */
export default function suspension(k: Kit): Scene3D<SuspensionParams> {
  const g = new THREE.Group();
  const { P } = k;
  const steel = k.mat(P.steel, { metal: 0.35, rough: 0.4 });
  const dark = k.mat(P.text, { rough: 0.5 });
  const paint: Record<Part, THREE.Material> = { shell: k.mat(P.paint, { rough: 0.25 }), cap: steel, pin: dark, inner: k.mat(P.muted, { rough: 0.9 }), outer: k.mat(P.muted, { rough: 0.9 }) };
  const named = <T extends THREE.Object3D>(name: string, o: T, to: THREE.Object3D) => { o.name = name; to.add(o); return o; };

  const string = new THREE.Group();
  const cut = new THREE.Group();
  const horns = new THREE.Group();
  const rings = new THREE.Group();
  g.add(string, cut, horns, rings);

  for (let i = 0; i < 3; i++) for (const part of ['shell', 'cap', 'pin', 'inner'] as const) named(NAME[part], turned(PROFILE[part], paint[part], 64), string).position.y = center(i);

  // 위쪽 연결: 완금 끝에서 내려온 막대의 공이 첫 캡에 걸린다
  const first = center(0) + CAP_TOP;
  const armY = first + 0.62;
  const pinTop = turned([[0, -0.17], [0.07, -0.165], [0.11, -0.13], [0.11, -0.105], [0.06, -0.07], [0.06, 0.55], [0, 0.55]], dark, 24);
  named('연결 금구', pinTop, string).position.y = first;
  named('연결 금구', box(0.3, 0.14, 0.2, steel, [0, first + 0.3, 0]), string);
  named('완금', box(0.2, 0.2, 2.1, steel, [0, armY, -0.85]), string);
  // 아래쪽 연결: 마지막 핀이 소켓에 걸리고, 그 아래에 전선을 무는 클램프가 달린다
  const last = center(2) - PITCH + CAP_TOP;
  const wireY = last - 0.66;
  named('연결 금구', turned([[0, -0.3], [0.13, -0.3], [0.17, -0.2], [0.17, 0], [0.075, 0], [0.075, -0.05], [0.125, -0.08], [0.125, -0.18], [0, -0.18]], steel, 32), string).position.y = last;
  named('클램프', struts([-1, 1].map((s): [THREE.Vector3, THREE.Vector3] => [V(0, last - 0.26, s * 0.08), V(0, wireY, s * 0.15)]), 0.035, steel), string);
  // 전선을 아래에서 받치는 반원통
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.92, 32, 1, false, Math.PI, Math.PI).rotateZ(Math.PI / 2), k.mat(P.steel, { metal: 0.35, rough: 0.4, side: THREE.DoubleSide }));
  named('클램프', seat, string).position.y = wireY;
  named('클램프', box(0.4, 0.07, 0.3, steel, [0, wireY + 0.1, 0]), string);
  named('클램프', struts([-0.13, 0.13].flatMap((x) => [-1, 1].map((s): [THREE.Vector3, THREE.Vector3] => [V(x, wireY - 0.05, s * 0.125), V(x, wireY + 0.2, s * 0.125)])), 0.022, dark), string);
  named('전선', k.tube([V(-1.75, wireY - 0.07, 0), V(-0.9, wireY - 0.02, 0), V(0, wireY, 0), V(0.9, wireY - 0.02, 0), V(1.75, wireY - 0.07, 0)], 0.085, k.mat(P.a), false, 40), string);

  // 보호 금구는 위아래의 연결 금구에서 뻗는다
  const brass = k.mat(P.accent, { rough: 0.35 });
  const topY = first + 0.3;
  const lowY = last - 0.24;
  const tip = center(0) + 0.1;
  named('소호각', k.tube([V(0.1, topY, 0), V(0.75, topY - 0.02, 0), V(1.08, topY - 0.3, 0), V(1.1, tip, 0)], 0.045, brass, false, 48), horns);
  named('소호각', k.tube([V(0.1, lowY, 0), V(0.75, lowY + 0.02, 0), V(1.08, lowY + 0.3, 0), V(1.1, -tip, 0)], 0.045, brass, false, 48), horns);
  for (const [y, from] of [[center(0) + 0.1, topY], [center(2) - 0.1, lowY]]) {
    named('소호환', ring(1.02, brass, 0.05), rings).position.y = y;
    named('소호환', struts([-1, 1].map((s): [THREE.Vector3, THREE.Vector3] => [V(0, from, 0), V(s * 1.02, y, 0)]), 0.032, brass), rings);
  }

  // 한 장 단면: 앞쪽 절반을 잘라 낸다. 다음 장도 그려 핀이 걸린 자리를 보인다
  for (const y of [PITCH / 2, -PITCH / 2]) for (const part of Object.keys(PROFILE) as Part[]) {
    const pts = PROFILE[part].map(([r, h]) => new THREE.Vector2(r, h));
    const closed = pts[0].equals(pts[pts.length - 1]) ? pts : [...pts, pts[0].clone()];
    const both = k.mat(part === 'shell' ? P.paint : part === 'cap' ? P.steel : part === 'pin' ? P.text : P.muted, { rough: 0.6, side: THREE.DoubleSide });
    named(NAME[part], new THREE.Mesh(new THREE.LatheGeometry(closed, 40, Math.PI / 2, Math.PI), both), cut).position.y = y;
    for (const s of [1, -1]) named(NAME[part], new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(closed.slice(0, -1).map((q) => new THREE.Vector2(s * q.x, q.y)))), both), cut).position.y = y;
  }

  const whole = (p: SuspensionParams) => p.mode !== 1;
  const section = (p: SuspensionParams) => p.mode === 1;
  const up = PITCH / 2;
  const labels: Label<SuspensionParams>[] = [
    { text: '완금', at: [0, armY, -0.9], off: [-8, -18], show: whole },
    { text: '캡', at: [0, center(1) + 0.3, 0], off: [-34, -4], show: whole },
    { text: '갓', at: [0, center(1) - 0.02, 0], off: [-62, 4], show: whole },
    { text: '핀', at: [0, center(1) - 0.42, 0], off: [24, 0], show: whole },
    { text: '클램프', at: [0, wireY - 0.1, 0], off: [0, 22], show: whole },
    { text: '전선', at: [-1.3, wireY - 0.04, 0], off: [0, 18], color: '--ph-a', show: whole },
    { text: '소호각', at: [1.1, tip + 0.2, 0], off: [12, 30], color: '--accent', show: (p) => p.mode === 2 },
    { text: '소호환', at: [1.02, center(0) + 0.1, 0], off: [26, -14], color: '--accent', show: (p) => p.mode === 3 },
    { text: '캡', at: [0.29, up + 0.22, 0], off: [26, -12], show: section },
    { text: '핀', at: [0, up - 0.4, 0], off: [24, 0], show: section },
    { text: '사기', at: [-0.5, up - 0.06, 0], off: [-16, 24], show: section },
    { text: '다음 장의 캡', at: [0.29, -up + 0.2, 0], off: [56, -14], show: section },
  ];
  return {
    object: g,
    view: VIEWS[0],
    labels,
    update(_, p) {
      string.visible = p.mode !== 1;
      cut.visible = p.mode === 1;
      horns.visible = p.mode === 2;
      rings.visible = p.mode === 3;
    },
  };
}

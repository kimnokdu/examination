import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, struts, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';

export type Spot = 'all' | 'in' | 'meter' | 'cb' | 'tr' | 'sc' | 'lv';
export interface RoomParams {
  /** 가리키는 곳 */
  pick: Spot;
}

type P3 = THREE.Vector3;
const HV = 0.55;
/** 세 상의 앞뒤 자리 */
const Z = [-0.34, 0, 0.34];

/** 꺾은선 관 */
function line(pts: P3[], r: number, material: THREE.Material): THREE.Mesh {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) curve.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 20, r, 8, false), material);
}

/**
 * 수변전실을 왼쪽(인입)에서 오른쪽(저압)으로 늘어놓은 모습. 세 상의 모선을 세 가닥으로 그린다.
 * 인입 → 단로기, 피뢰기 → 계기용 변압변류기 → 차단기와 변성기 → 변압기 → 저압반. 콘덴서는 뒤쪽.
 */
export default function substation(k: Kit): Scene3D<RoomParams> {
  const { P } = k;
  const g = new THREE.Group();
  const groups = new Map<Exclude<Spot, 'all'>, THREE.MeshStandardMaterial[]>();
  /** 곳마다 따로 흐리게 할 수 있도록 물감을 복사해 둔다 */
  const paint = (spot: Exclude<Spot, 'all'>, color: string, o: { metal?: number; rough?: number; opacity?: number } = {}) => {
    const m = k.mat(color, o).clone();
    m.userData.base = o.opacity ?? 1;
    m.transparent = true;
    (groups.get(spot) ?? groups.set(spot, []).get(spot)!).push(m);
    return m;
  };

  const copper = k.mat(P.copper, { metal: 0.55, rough: 0.35 });
  const earth = k.mat(P.muted, { rough: 0.7 });
  const insul = (s: Exclude<Spot, 'all'>) => paint(s, P.alu, { rough: 0.3 });

  // 바닥과 받침 기둥
  g.add(grid(k, 8, 8, -1.3));
  const posts: [P3, P3][] = [];
  for (const x of [-2.55, -1.75]) for (const z of [-0.55, 0.55]) posts.push([V(x, -1.3, z), V(x, 0.3, z)]);
  g.add(struts(posts, 0.03, k.mat(P.iron, { metal: 0.4 })));

  // 인입: 벽에서 내려오는 케이블과 벽
  g.add(box(0.1, 3.0, 1.4, k.mat(P.iron, { opacity: 0.3 }), [-3.35, 0.2, 0], 0));
  // 단로기: 애자 두 개와 그 위의 칼날
  const dsI = insul('in');
  const ds = paint('in', P.steel, { metal: 0.6, rough: 0.35 });
  for (const z of Z) {
    for (const x of [-2.55, -2.05]) g.add(struts([[V(x, 0.3, z), V(x, HV - 0.02, z)]], 0.06, dsI, 12));
    g.add(struts([[V(-2.55, HV + 0.03, z), V(-2.05, HV + 0.03, z)]], 0.04, ds));
  }
  // 피뢰기: 모선에서 접지 모선으로 내려가는 애자 통
  const la = paint('in', P.paint, { rough: 0.5 });
  for (const z of Z) {
    g.add(struts([[V(-1.75, -0.55, z), V(-1.75, 0.2, z)]], 0.075, la, 16));
    g.add(struts([[V(-1.75, 0.2, z), V(-1.75, HV, z)], [V(-1.75, -0.55, z), V(-1.75, -0.9, z)]], 0.018, earth));
    for (const y of [-0.4, -0.2, 0.0]) g.add(struts([[V(-1.75, y - 0.02, z), V(-1.75, y + 0.02, z)]], 0.11, la, 16));
  }
  g.add(struts([[V(-1.75, -0.9, -0.34), V(-1.75, -0.9, 0.75)], [V(-1.75, -0.9, 0.75), V(-1.75, -1.3, 0.75)]], 0.025, earth));

  // 계기용 변압변류기와 전력량계
  const mof = paint('meter', P.paint, { rough: 0.55 });
  const mofI = insul('meter');
  g.add(box(0.5, 0.55, 1.0, mof, [-1.05, -0.2, 0], 0.05));
  g.add(box(0.5, 0.95, 0.9, paint('meter', P.iron, { opacity: 0.55 }), [-1.05, -0.9, 0], 0.03));
  for (const z of Z) for (const x of [-1.2, -0.9]) g.add(struts([[V(x, 0.05, z), V(x, HV, z)]], 0.04, mofI, 12));
  g.add(box(0.28, 0.34, 0.1, paint('meter', P.surface), [-1.05, -0.75, 0.52], 0.02), box(0.18, 0.08, 0.02, paint('meter', P.text), [-1.05, -0.69, 0.58], 0));

  // 진공차단기: 문 없는 함 안의 진공밸브 셋
  const cab = paint('cb', P.paint, { opacity: 0.3 });
  g.add(box(0.55, 1.4, 1.1, cab, [-0.3, 0.0, 0], 0.03));
  const bottle = paint('cb', P.steel, { rough: 0.3, metal: 0.55 });
  for (const z of Z) {
    g.add(struts([[V(-0.3, -0.05, z), V(-0.3, 0.4, z)]], 0.085, bottle, 20));
    // 밸브를 받치는 애자, 들어가는 쪽(x −0.45)과 나가는 쪽(x −0.15)의 부싱
    g.add(struts([[V(-0.3, -0.37, z), V(-0.3, -0.19, z)]], 0.035, insul('cb'), 10));
    g.add(struts([[V(-0.45, 0.14, z), V(-0.45, 0.32, z)], [V(-0.15, 0.475, z), V(-0.15, 0.525, z)]], 0.052, insul('cb'), 12));
  }
  g.add(box(0.4, 0.28, 0.95, paint('cb', P.iron, { metal: 0.4 }), [-0.3, -0.5, 0], 0.03));
  // 계기용 변압기: 앞쪽에 매단 작은 통, 앞에 전력퓨즈
  const pt = paint('cb', P.paint, { rough: 0.5 });
  g.add(box(0.26, 0.32, 0.26, pt, [-0.65, 0.05, 0.9], 0.04));
  g.add(struts([[V(-0.65, 0.21, 0.9), V(-0.65, HV, 0.9)]], 0.035, paint('cb', P.alu), 10));
  g.add(struts([[V(-0.65, HV, 0.34), V(-0.65, HV, 0.9)]], 0.015, copper));
  g.add(struts([[V(-0.65, HV, 0.52), V(-0.65, HV, 0.72)]], 0.04, paint('cb', P.surface), 10));
  // 변류기: 상마다 고리. 영상변류기: 세 상을 함께 두르는 큰 고리
  const ct = paint('cb', P.c, { rough: 0.45 });
  const torus = (r: number, tube: number, x: number, z: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 36), m);
    o.rotation.y = Math.PI / 2;
    o.position.set(x, HV, z);
    g.add(o);
  };
  for (const z of Z) torus(0.085, 0.045, 0.15, z, ct);
  torus(0.52, 0.04, 0.45, 0, paint('cb', P.b, { rough: 0.45 }));

  // 변압기: 외함, 방열핀, 1차 부싱
  const tank = paint('tr', P.paint, { rough: 0.55 });
  g.add(box(0.75, 1.0, 1.05, tank, [1.45, -0.55, 0], 0.08));
  const fin = paint('tr', P.iron, { metal: 0.4 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.add(box(0.05, 0.75, 0.2, fin, [1.18 + i * 0.11, -0.58, s * 0.63], 0.01));
  const trI = insul('tr');
  const trS = paint('tr', P.copper, { metal: 0.55 });
  for (const z of Z) {
    g.add(struts([[V(1.25, -0.05, z), V(1.25, 0.4, z)]], 0.055, trI, 12), struts([[V(1.25, 0.4, z), V(1.25, HV, z)]], 0.02, trS));
    g.add(struts([[V(1.68, -0.05, z), V(1.68, 0.18, z)]], 0.06, trI, 12));
  }

  // 전력용 콘덴서와 직렬리액터: 뒤쪽. 모선에서 갈라져 리액터를 지나 콘덴서로 간다
  const sc = paint('sc', P.alu, { metal: 0.3, rough: 0.45 });
  const sr = paint('sc', P.copper, { metal: 0.6, rough: 0.35 });
  const scLine = paint('sc', P.copper, { metal: 0.55, rough: 0.35 });
  Z.forEach((z, i) => {
    const x = 0.55 + i * 0.28;
    // 다른 상의 모선을 넘어가도록 앞의 상일수록 높이 올린다
    const tap = 0.7 + i * 0.05;
    const up = HV + i * 0.14;
    g.add(line([V(tap, HV, z), ...(i ? [V(tap, up, z)] : []), V(x, up, -0.75), V(x, up, -1.15), V(x, -0.1, -1.15)], 0.022, scLine));
    for (let n = 0; n < 4; n++) {
      const turn = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 24), sr);
      turn.rotation.x = Math.PI / 2;
      turn.position.set(x, -0.15 - n * 0.075, -1.15);
      g.add(turn);
    }
    g.add(struts([[V(x, -0.43, -1.15), V(x, -0.55, -1.15)]], 0.022, scLine));
    g.add(struts([[V(x, -1.25, -1.15), V(x, -0.55, -1.15)]], 0.12, sc, 20));
  });

  // 저압반: 반투명 함 안의 차단기들
  g.add(box(0.6, 1.8, 1.25, paint('lv', P.paint, { opacity: 0.32 }), [2.6, -0.4, 0], 0.03));
  const breaker = paint('lv', P.iron, { metal: 0.3 });
  const knob = paint('lv', P.surface);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    g.add(box(0.14, 0.2, 0.24, breaker, [2.83, -0.1 - i * 0.32, -0.3 + j * 0.3], 0.02), box(0.02, 0.09, 0.07, knob, [2.91, -0.1 - i * 0.32, -0.3 + j * 0.3], 0));
  }
  const panel = paint('lv', P.surface, { rough: 0.7 });
  g.add(box(0.12, 0.55, 0.45, panel, [3.35, 0.8, 0], 0.03));
  for (let i = 0; i < 4; i++) g.add(box(0.03, 0.07, 0.3, paint('lv', P.iron), [3.42, 0.97 - i * 0.11, 0], 0));

  // 고압 모선과 저압 모선(저압은 전류가 커서 굵다). 단로기 구간은 칼날이 모선을 대신한다
  const bead = k.mat(P.accent, { glow: 0.55, rough: 0.3, metal: 0 });
  const flows: Beads[] = [];
  Z.forEach((z) => {
    // 고압은 기기 속을 직렬로 지난다. 관은 기기 밖의 토막만 그리고, 구슬은 이어진 길을 간다
    const at = (x: number, y: number) => V(x, y, z);
    const lead = [at(-3.3, 1.5), at(-2.85, 1.5), at(-2.85, HV), at(-2.55, HV)];
    const toMof = [at(-2.05, HV), at(-1.2, HV), at(-1.2, 0.05)];
    const toCb = [at(-0.9, 0.05), at(-0.9, HV), at(-0.45, HV), at(-0.45, -0.15), at(-0.3, -0.15), at(-0.3, -0.05)];
    const toTr = [at(-0.3, 0.4), at(-0.3, 0.45), at(-0.15, 0.45), at(-0.15, HV), at(1.25, HV), at(1.25, -0.05)];
    const hv = [...lead, ...toMof, ...toCb, ...toTr];
    const lv = [V(1.68, -0.05, z), V(1.68, 0.3, z), V(2.45, 0.3, z), V(2.45, -0.1, z)];
    const out = [V(2.45, -0.1, z), V(2.45, 0.75, z), V(3.3, 0.75, z)];
    for (const part of [lead, toMof, toCb, toTr]) g.add(line(part, 0.028, copper));
    g.add(line(lv, 0.05, copper), line(out, 0.035, copper));
    flows.push(new Beads(hv, bead, { n: 20, r: 0.045 }), new Beads([...lv.slice(0, -1), ...out], bead, { n: 8, r: 0.06 }));
  });
  for (const f of flows) g.add(f);
  // 땅
  g.add(turned([[0.02, -0.02], [0.16, -0.02], [0.16, 0.02], [0.02, 0.02]], earth, 20).translateX(-1.75).translateY(-1.3).translateZ(0.75));

  const is = (...w: Spot[]) => (p: RoomParams) => w.includes(p.pick);
  return {
    view: { az: 14, el: 22, dist: 11.8, target: [0.25, -0.1, 0] },
    object: g,
    update(t, p) {
      for (const f of flows) f.move(t * 0.18);
      for (const [spot, list] of groups) {
        const on = p.pick === 'all' || p.pick === spot;
        for (const m of list) {
          m.opacity = m.userData.base * (on ? 1 : 0.18);
          m.depthWrite = m.opacity >= 1;
        }
      }
    },
    // 이름은 가리키는 것의 바로 위나 아래에 둔다. 전체 모습에서는 양 끝의 이름이 반대쪽에서 볼 때 흐려진다
    labels: [
      { text: '인입', at: [-2.85, 1.5, 0], off: [0, -14], facing: [-0.5, 0, 0.87], show: is('all', 'in') },
      { text: '변압기', at: [1.45, -1.05, 0.55], off: [0, 14], facing: [0.24, 0, 0.97], show: is('all') },
      { text: '변압기', at: [1.45, -1.05, 0.55], off: [0, 14], facing: [0, 0, 1], show: is('tr') },
      { text: '저압반', at: [2.6, -1.3, 0.3], off: [0, 14], facing: [0.5, 0, 0.87], show: is('all', 'lv') },
      { text: '단로기', at: [-2.3, HV, 0], off: [0, -18], show: is('in') },
      { text: '피뢰기', at: [-1.75, -0.45, 0.34], off: [0, 4], show: is('in') },
      { text: '접지', at: [-1.75, -1.3, 0.75], off: [0, 12], show: is('in') },
      { text: '계기용 변압변류기', at: [-1.05, HV, 0], off: [0, -18], show: is('meter') },
      { text: '전력량계', at: [-1.05, -0.9, 0.55], off: [0, 16], show: is('meter') },
      { text: '진공차단기', at: [-0.3, -0.7, 0], off: [0, 16], show: is('cb') },
      { text: '계기용 변압기', at: [-0.65, -0.1, 0.9], off: [-20, 20], facing: [0, 0, 1], show: is('cb') },
      { text: '변류기', at: [0.15, HV + 0.12, 0], off: [-14, -16], show: is('cb') },
      { text: '영상변류기', at: [0.45, HV + 0.52, 0], off: [22, -14], show: is('cb') },
      { text: '직렬리액터', at: [0.83, -0.25, -1.15], off: [0, -2], show: is('sc') },
      { text: '전력용 콘덴서', at: [0.83, -1.2, -1.15], off: [0, 16], show: is('sc') },
      { text: '분전반으로', at: [3.35, 1.05, 0], off: [-10, -16], show: is('lv') },
      { text: '저압 차단기', at: [2.9, -0.75, 0.3], off: [0, 8], show: is('lv') },
    ],
  };
}

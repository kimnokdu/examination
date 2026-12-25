import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, charge, trace, type Field } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { contour, fan, field, LAYOUTS, potential, type Layout, type Source, type Spot } from './potential.math';
import { A, along, B, WAYS } from './work-path.math';

export interface HillParams {
  layout: Layout;
  /** 등전위선: 없음, B 와 A 를 지나는 둘만, 3 V 마다 모두 */
  lines: 'none' | 'ends' | 'all';
  /** 비탈을 따라 구르는 구슬. path 는 구슬이 지나는 전기력선까지 */
  roll: 'none' | 'beads' | 'path';
  /** 앞 그림의 세 길로 올라가는 +1 C */
  climb: boolean;
}

/** 바닥은 1 m 가 S, 높이는 1 V 가 H. 바닥의 반지름 R(m), 꼭대기를 자른 전위 TOP(V) */
const [S, H, R] = [0.65, 0.12, 4];
export const TOP = 18;
const STEP = 3;
/** 시계 한 바퀴(초) */
export const TURN = 8;
/** 길을 오르는 +1 C 이 시계 한 바퀴의 처음과 끝에 잠깐 머문다 */
export const climbed = (t: number) => Math.min(1, Math.max(0, ((t / TURN) % 1 - 0.04) / 0.8));

/** 바닥의 자리 (x, p) 를 그 점의 전위만큼 들어 올린다. 지도의 위쪽(p > 0)이 뒤(−z)다 */
export const lift = (list: readonly Source[], [x, p]: Spot, up = 0) => V(x * S, potential(list, x, p) * H + up, -p * S);

/** 전위를 높이로 삼은 땅. 색도 높이를 따른다: 0 V 는 회색, + 는 빨강, − 는 파랑 */
function land(k: Kit, list: readonly Source[]): THREE.Group {
  const g = new THREE.Group();
  const [zero, plus, minus] = [k.P.steel, k.P.north, k.P.south].map((c) => new THREE.Color(c));
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide });
  list.forEach((s, i) => {
    const spokes = fan(list, i, TOP, R, list.length > 1 ? 36 : 40, 36);
    const m = spokes[0].length;
    const [pos, nor, col, index] = [[], [], [], []] as number[][];
    const c = new THREE.Color();
    for (const spot of spokes.flat()) {
      pos.push(...lift(list, spot).toArray());
      const [ex, ep] = field(list, ...spot);
      nor.push(...V((H / S) * ex, 1, -(H / S) * ep).normalize().toArray());
      const v = potential(list, ...spot);
      c.copy(zero).lerp(v < 0 ? minus : plus, Math.min(1, Math.abs(v) / TOP));
      col.push(c.r, c.g, c.b);
    }
    for (let a = 0; a < spokes.length; a++) for (let b = 0; b < m - 1; b++) {
      const [p, q] = [a * m + b, ((a + 1) % spokes.length) * m + b];
      // 왼쪽 전하의 부챗살은 거꾸로 돈다
      if (s.x < 0) index.push(p, q, p + 1, p + 1, q, q + 1); else index.push(p, p + 1, q, p + 1, q + 1, q);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(index);
    g.add(new THREE.Mesh(geo, skin));
    // 자른 꼭대기 위(웅덩이는 바닥 아래)에 전하를 놓아 어느 자리인지 보인다
    const ball = charge(k, s.q > 0 ? 1 : -1, 0.24);
    ball.position.set(s.x * S, Math.sign(s.q) * (TOP * H + 0.17), 0);
    g.add(ball);
  });
  return g;
}

/** 바닥에서 본 전기력선(m). 전하마다 12 가닥, 두 전하를 잇는 가닥은 + 쪽에서만 센다 */
export function linesOn(list: readonly Source[]): Spot[][] {
  const E: Field = (p, out) => { const [ex, ep] = field(list, p.x, -p.z); return out.set(ex, 0, -ep); };
  return list.flatMap((s) => {
    const other = list.find((o) => o !== s);
    const near = (p: THREE.Vector3) => !!other && Math.hypot(p.x - other.x, p.z) < 0.3;
    return Array.from({ length: 12 }, (_, i) => {
      const a = ((15 + 30 * i) * Math.PI) / 180;
      const l = trace(E, V(s.x + 0.3 * Math.cos(a), 0, 0.3 * Math.sin(a)), { step: 0.04, bound: R, back: s.q < 0, stop: near });
      return s.q < 0 && near(l[l.length - 1]) ? [] : s.q < 0 ? l.reverse() : l;
    });
  }).map((l) => l.map((p): Spot => [p.x, -p.z]).filter((p) => Math.abs(potential(list, ...p)) <= TOP)).filter((l) => l.length > 8);
}

/** 전위를 높이로 본 언덕 */
export default function potentialHill(k: Kit): Scene3D<HillParams> {
  const { P } = k;
  const root = new THREE.Group();
  const ink = k.mat(P.text, { rough: 0.7, metal: 0 });
  const floor = k.mesh(new THREE.CircleGeometry(R * S, 96).rotateX(-Math.PI / 2), k.mat(P.muted, { opacity: 0.16, rough: 0.9, side: THREE.DoubleSide }));
  const rim = k.mesh(new THREE.TorusGeometry(R * S, 0.012, 8, 120).rotateX(Math.PI / 2), k.mat(P.muted, { rough: 0.8 }));
  root.add(floor, rim);

  const sites = (Object.keys(LAYOUTS) as Layout[]).map((name) => {
    const list = LAYOUTS[name];
    const g = new THREE.Group();
    g.add(land(k, list));
    const rings: { level: number; o: THREE.Object3D }[] = [];
    for (let level = -TOP; level <= TOP; level += STEP) for (const { points, closed } of contour(list, level, R, 60)) {
      const o = k.tube(points.map((p) => lift(list, p)), 0.017, ink, closed, 132);
      g.add(o); rings.push({ level, o });
    }
    const paths = linesOn(list).map((l) => {
      const up = l.map((p) => lift(list, p));
      const thin = k.tube(up.filter((_, i) => i % 4 === 0 || i === up.length - 1), 0.011, k.mat(P.muted, { rough: 0.7 }), false, 48);
      const beads = new Beads(l.map((p) => lift(list, p, 0.03)), k.mat(P.accent, { glow: 0.5 }), { n: Math.max(2, Math.round(l.length / 28)), r: 0.04 });
      g.add(thin, beads);
      return { thin, beads, len: l.length / 28 };
    });
    root.add(g);
    return { name, g, rings, paths };
  });

  // 앞 그림의 세 길을 땅 위에 그리고 +1 C 이 함께 오른다
  const hike = new THREE.Group();
  const trail = k.mat(P.accent, { rough: 0.5, glow: 0.2 });
  const climbers = (['bent', 'straight', 'far'] as const).map((name) => {
    const { pts } = WAYS[name];
    hike.add(k.tube(pts.filter((_, i) => i % 6 === 0 || i === pts.length - 1).map((p) => lift(LAYOUTS.one, [...p])), 0.026, trail, false, 160));
    const ball = k.mesh(new THREE.SphereGeometry(0.1, 24, 16), k.mat(P.north, { rough: 0.35, metal: 0 }));
    hike.add(ball);
    return { way: WAYS[name], ball };
  });
  const spot = (layout: Layout, at: Spot) => { const m = k.mesh(new THREE.SphereGeometry(0.055, 16, 12), ink); m.position.copy(lift(LAYOUTS[layout], at)); return m; };
  hike.add(spot('one', [...A]), spot('one', [...B]));
  root.add(hike);
  // 두 전하의 한가운데
  for (const { name, g } of sites) if (name !== 'one') g.add(spot(name, [0, 0]));

  /**
   * 전하 하나의 언덕에서 전위 v 인 자리(방위 deg)의 이름표. 지도처럼 등전위선 위에 얹는다.
   * 이름표는 언덕에 가려지지 않으므로, 뒤로 돌아가면 흐려지게 바깥에서 위로 45° 기운 쪽(facing)을 준다.
   */
  const at = (v: number, deg: number, text: string, show: (p: HillParams) => boolean, off?: [number, number]): Label<HillParams> => {
    const [r, a] = [(9 / v) * S, (deg * Math.PI) / 180];
    return { text, at: [r * Math.cos(a), v * H, -r * Math.sin(a)], facing: [0.71 * Math.cos(a), 0.71, -0.71 * Math.sin(a)], off, show: (p) => p.layout === 'one' && show(p) };
  };
  const [cos, sin] = [Math.cos(0.9), Math.sin(0.9)];
  const labels: Label<HillParams>[] = [
    // 방위를 나누어 처음 자리에서도, 바로 위에서 보아도 서로 겹치지 않는다
    ...([[3, -30], [6, -45], [9, -60]] as const).map(([v, deg]) => at(v, deg, `${v} V`, (p) => p.lines === 'all')),
    at(TOP, -20, `${TOP} V`, (p) => p.lines === 'none', [34, 0]),
    at(3, 0, 'B 3 V', (p) => p.climb, [0, 20]),
    at(9, 60, 'A 9 V', (p) => p.climb, [34, -4]),
    { text: '0 V', at: [R * S * cos, 0, R * S * sin], facing: [0.71 * cos, 0.71, 0.71 * sin], show: (p) => p.layout !== 'opposite' },
    { text: '0 V', at: [0, 0, R * S + 0.16], facing: [0, 0.71, 0.71], show: (p) => p.layout === 'opposite' },
    { text: '고개 10 V', at: lift(LAYOUTS.same, [0, 0], 0.36).toArray(), show: (p) => p.layout === 'same' },
  ];

  return {
    view: { az: 24, el: 20, dist: 12, target: [0, 0.8, 0] },
    object: root,
    labels,
    update(t, p) {
      for (const s of sites) {
        s.g.visible = s.name === p.layout;
        for (const { level, o } of s.rings) o.visible = p.lines === 'all' || (p.lines === 'ends' && (level === 3 || level === 9));
        for (const { thin, beads, len } of s.paths) {
          beads.visible = p.roll !== 'none'; thin.visible = p.roll === 'path';
          if (beads.visible) beads.move((t * 0.45) / len);
        }
      }
      hike.visible = p.climb;
      if (p.climb) for (const { way, ball } of climbers) ball.position.copy(lift(LAYOUTS.one, [...along(way, climbed(t)).at], 0.08));
    },
  };
}

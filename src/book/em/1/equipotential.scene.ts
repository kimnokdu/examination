import { THREE, V, type Kit } from '../../../stage/kit';
import { box, charge } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { linesOf } from './field-lines.scene';
import { field, GAP, LAYOUTS, outline, potential, type Layout, type Spot } from './potential.math';

export type Shape = Layout | 'plates';
export interface SurfaceParams {
  shape: Shape;
  /** 그려 볼 등전위면의 전위(V) */
  volt: number;
}

/** 1 m 를 S 로 그린다. 두 전하가 field-lines 그림과 같은 자리(±1.05)에 와서 그 전기력선을 그대로 쓴다 */
export const S = 1.05 / GAP;
const BOUND = 2.6 / S;
/** 색이 가장 짙어지는 전위 */
const FULL = 12;
/** 평행판: 두 판의 전위차(V)와 그림에서의 간격, 판의 크기 */
export const PLATES = { volt: 100, gap: 3, size: 2.9 };
/** 시계 한 바퀴(초) */
export const TURN = 8;
const [ROWS, COLS] = [96, 72];
const TAU = 2 * Math.PI;

/** 꺾은선을 길이가 고른 n+1 개의 점으로 */
function even(l: readonly Spot[], n: number): Spot[] {
  const at = [0];
  for (let i = 1; i < l.length; i++) at.push(at[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (at[at.length - 1] * i) / n;
    while (k < l.length - 1 && at[k] < s) k++;
    const u = (s - at[k - 1]) / (at[k] - at[k - 1] || 1);
    return [l[k - 1][0] + (l[k][0] - l[k - 1][0]) * u, l[k - 1][1] + (l[k][1] - l[k - 1][1]) * u];
  });
}

/** 등전위면의 옆모습. 점마다 자리와 전계의 방향(면에 수직인 방향)을 적는다 */
export type Skin = { at: Spot; n: Spot }[];
export function skins(shape: Layout, volt: number): Skin[] {
  return outline(LAYOUTS[shape], volt, BOUND).map((l) => {
    const skin: Skin = even(l, ROWS).map((at) => {
      const [ex, ep] = field(LAYOUTS[shape], ...at);
      const e = Math.hypot(ex, ep) || 1;
      return { at, n: [ex / e, ep / e] };
    });
    // 돌려 만든 세모의 겉이 수직 방향과 같은 쪽을 보게 차례를 맞춘다. 어긋나면 면이 어둡게 칠해진다
    const [a, b] = [skin[ROWS / 2], skin[ROWS / 2 + 1]];
    return (b.at[1] - a.at[1]) * a.n[0] - (b.at[0] - a.at[0]) * a.n[1] < 0 ? skin.reverse() : skin;
  });
}

/** 면 위에서 ∞ 자를 그리며 도는 +1 C 의 자리와 힘의 방향. u 는 시계 한 바퀴에서의 자리. 이름표가 있는 꼭대기는 비켜 간다 */
export function wander(skin: Skin, u: number): { at: THREE.Vector3; force: THREE.Vector3 } {
  const row = (0.5 + 0.3 * Math.sin(u * TAU)) * ROWS;
  const [i, k] = [Math.floor(row), row % 1];
  const [a, b] = [skin[i], skin[i + 1]];
  const mix = (p: Spot, q: Spot): Spot => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const [at, n] = [mix(a.at, b.at), mix(a.n, b.n)];
  const tilt = ((-20 + 50 * Math.sin(2 * u * TAU)) * Math.PI) / 180;
  const [c, s] = [Math.cos(tilt), Math.sin(tilt)];
  return { at: V(at[0], at[1] * s, at[1] * c).multiplyScalar(S), force: V(n[0], n[1] * s, n[1] * c).normalize() };
}
/** 힘 화살표의 길이(크기가 아니라 방향만 나타낸다)와 +1 C 의 반지름 */
const [PUSH, BALL] = [0.8, 0.1];
/**
 * 힘 화살표의 꼬리. 보통은 공에서 떠난다. 공이 −전하나 −판을 가까이 바라볼 때는 화살표가 그것을 뚫고 나와 거꾸로 읽히므로,
 * 공의 겉에서 끝나게 뒤로 물린다. 0 V 인 −판의 겉면에서도 화살표는 두 판 사이에 있다.
 */
function tail({ shape, volt }: SurfaceParams, at: THREE.Vector3, force: THREE.Vector3): THREE.Vector3 {
  const near = shape === 'plates' ? volt < 30 : volt < 0;
  return near ? at.clone().addScaledVector(force, -(PUSH + BALL)) : at;
}
/** 평행판 사이의 면 위에서 */
const slide = (volt: number, u: number) => ({ at: V(PLATES.gap * (0.5 - volt / PLATES.volt), 1.1 * Math.sin(u * TAU), 1.1 * Math.sin(2 * u * TAU)), force: V(1, 0, 0) });

/** 전기력선과, 그 점마다의 전위(V) */
export const paths = (shape: Layout) => linesOf([LAYOUTS[shape][0].q, LAYOUTS[shape][1]?.q ?? 0]).map((l) => ({ l, v: l.map((p) => potential(LAYOUTS[shape], p.x / S, Math.hypot(p.y, p.z) / S)) }));

/** 전기력선 l 이 전위 volt 인 면을 뚫는 자리와 방향. v 는 l 의 점마다의 전위로, 따라갈수록 낮아지기만 하므로 많아야 하나다 */
export function crossing(l: THREE.Vector3[], v: number[], volt: number): { at: THREE.Vector3; to: THREE.Vector3 } | null {
  const j = v.findIndex((x) => x <= volt);
  if (j < 1) return null;
  return { at: l[j - 1].clone().lerp(l[j], (v[j - 1] - volt) / (v[j - 1] - v[j])), to: l[j].clone().sub(l[j - 1]).normalize() };
}

/** 전위가 같은 점을 모은 면과, 그 면을 뚫고 지나는 전기력선 */
export default function equipotential(k: Kit): Scene3D<SurfaceParams> {
  const { P } = k;
  const root = new THREE.Group();
  const [zero, plus, minus] = [P.steel, P.north, P.south].map((c) => new THREE.Color(c));
  const wire = k.mat(P.muted, { rough: 0.7 });
  const dart = k.mat(P.text, { rough: 0.6 });

  // 전하와 전기력선. 화살촉은 전기력선이 면을 뚫는 자리에 놓는다
  const cone = new THREE.ConeGeometry(0.06, 0.17, 14);
  const sites = (Object.keys(LAYOUTS) as Layout[]).map((name) => {
    const g = new THREE.Group();
    for (const s of LAYOUTS[name]) { const c = charge(k, s.q > 0 ? 1 : -1, 0.26); c.position.x = s.x * S; g.add(c); }
    const all = paths(name);
    for (const { l } of all) g.add(k.tube(l.filter((_, i) => i % 4 === 0 || i === l.length - 1), 0.011, wire, false, 56));
    const darts = new THREE.InstancedMesh(cone, dart, all.length);
    darts.frustumCulled = false;
    g.add(darts);
    root.add(g);
    return { name: name as Shape, g, all, darts };
  });

  // 평행판: 평등 전계
  const plates = new THREE.Group();
  const { gap, size } = PLATES;
  plates.add(box(0.1, size, size, k.mat(P.north, { rough: 0.4, opacity: 0.55 }), [-gap / 2 - 0.05, 0, 0]), box(0.1, size, size, k.mat(P.south, { rough: 0.4, opacity: 0.55 }), [gap / 2 + 0.05, 0, 0]));
  const holes = [-1.05, -0.35, 0.35, 1.05].flatMap((y) => [-1.05, -0.35, 0.35, 1.05].map((z) => V(0, y, z)));
  for (const h of holes) plates.add(k.tube([V(-gap / 2, h.y, h.z), V(0, h.y, h.z), V(gap / 2, h.y, h.z)], 0.011, wire, false, 4));
  const plateDarts = new THREE.InstancedMesh(cone, dart, holes.length);
  plateDarts.frustumCulled = false;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateY(Math.PI / 2));
  plates.add(plateDarts, sheet);
  root.add(plates);

  // 등전위면: 옆모습을 x 축 둘레로 돌린다. 둘로 나뉠 때가 있어 둘을 마련한다
  const skin = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, roughness: 0.35, metalness: 0 });
  sheet.material = skin;
  const shells = [0, 1].map(() => {
    const geo = new THREE.BufferGeometry();
    const n = (ROWS + 1) * (COLS + 1);
    for (const name of ['position', 'normal']) geo.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) { const a = i * (COLS + 1) + j; index.push(a, a + 1, a + COLS + 1, a + COLS + 1, a + 1, a + COLS + 2); }
    geo.setIndex(index);
    const m = new THREE.Mesh(geo, skin);
    m.frustumCulled = false;
    root.add(m);
    return m;
  });

  const ball = k.mesh(new THREE.SphereGeometry(BALL, 24, 16), k.mat(P.north, { rough: 0.35, metal: 0 }));
  const push = k.arrow(P.force, 0.032, 0.18);
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 8, 6), k.mat(P.accent, { rough: 0.6 }), 90);
  dots.frustumCulled = false;
  const top = new THREE.Object3D();
  root.add(ball, push, dots, top);

  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion();
  const [UP, ONE] = [V(0, 1, 0), V(1, 1, 1)];
  let shown = '';
  let walk: (u: number) => { at: THREE.Vector3; force: THREE.Vector3 } = (u) => slide(0, u);
  /** 전위나 배치가 바뀌었을 때만 면을 다시 세운다 */
  const rebuild = ({ shape, volt }: SurfaceParams) => {
    const key = `${shape} ${volt}`;
    if (key === shown) return;
    shown = key;
    const full = shape === 'plates' ? PLATES.volt : FULL;
    skin.color.copy(zero).lerp(volt < 0 ? minus : plus, Math.sqrt(Math.min(1, Math.abs(volt) / full)));
    const sides = shape === 'plates' ? [] : skins(shape, volt);
    walk = shape === 'plates' ? (u) => slide(volt, u) : (u) => wander(sides[0], u);
    shells.forEach((m, i) => {
      const l = sides[i];
      m.visible = !!l;
      if (!l) return;
      const { position, normal } = m.geometry.attributes;
      l.forEach(({ at, n }, a) => {
        for (let b = 0; b <= COLS; b++) {
          const [c, s] = [Math.cos((b / COLS) * TAU), Math.sin((b / COLS) * TAU)];
          position.setXYZ(a * (COLS + 1) + b, at[0] * S, at[1] * S * s, at[1] * S * c);
          normal.setXYZ(a * (COLS + 1) + b, n[0], n[1] * s, n[1] * c);
        }
      });
      position.needsUpdate = normal.needsUpdate = true;
    });
    for (const { name, all, darts } of sites) {
      if (name !== shape) continue;
      all.forEach(({ l, v }, i) => {
        const c = crossing(l, v, volt);
        darts.setMatrixAt(i, c ? m4.compose(c.at, q4.setFromUnitVectors(UP, c.to), ONE) : m4.makeScale(0, 0, 0));
      });
      darts.instanceMatrix.needsUpdate = true;
    }
    if (shape === 'plates') {
      const x = gap * (0.5 - volt / PLATES.volt);
      sheet.position.x = x;
      holes.forEach((h, i) => plateDarts.setMatrixAt(i, m4.compose(V(x, h.y, h.z), q4.setFromUnitVectors(UP, V(1, 0, 0)), ONE)));
      plateDarts.instanceMatrix.needsUpdate = true;
      top.position.set(x, size / 2 + 0.34, 0);
    } else {
      const high = sides[0].reduce((a, b) => (b.at[1] > a.at[1] ? b : a)).at;
      top.position.set(high[0] * S, high[1] * S + 0.34, 0);
    }
    for (let i = 0; i < dots.count; i++) dots.setMatrixAt(i, m4.makeTranslation(walk(i / dots.count).at));
    dots.instanceMatrix.needsUpdate = true;
  };

  return {
    view: { az: 24, el: 16, dist: 12.9 },
    object: root,
    labels: [
      { text: (_, p) => `${String(p.volt).replace('-', '−')} V`, at: top },
      { text: `+판 ${PLATES.volt} V`, at: [-gap / 2, -size / 2 - 0.55, 0], show: (p) => p.shape === 'plates' },
      { text: '−판 0 V', at: [gap / 2, -size / 2 - 0.55, 0], show: (p) => p.shape === 'plates' },
    ],
    update(t, p) {
      rebuild(p);
      for (const s of sites) s.g.visible = s.name === p.shape;
      plates.visible = p.shape === 'plates';
      const { at, force } = walk((t / TURN) % 1);
      ball.position.copy(at);
      push.set3(tail(p, at, force), force, PUSH);
    },
  };
}

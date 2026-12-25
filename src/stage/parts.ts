import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { THREE, V, type Kit } from './kit';

/** 여러 장면이 함께 쓰는 부품. 움직이는 것은 update 에서 시각만으로 다시 놓는다 */

const { Vector3 } = THREE;
type P3 = THREE.Vector3;
const UP = V(0, 1, 0);

/** 모서리를 조금 깎은 상자. at 은 가운데 */
export function box(w: number, h: number, d: number, material: THREE.Material, at: [number, number, number] = [0, 0, 0], round = 0.03): THREE.Mesh {
  const m = new THREE.Mesh(round > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2.1, h / 2.1, d / 2.1)) : new THREE.BoxGeometry(w, h, d), material);
  m.position.set(...at);
  return m;
}

/** 두 점을 잇는 막대 여러 개(철탑, 울타리, 틀). 한 번에 그려 가볍다 */
export function struts(pairs: readonly (readonly [P3, P3])[], r: number, material: THREE.Material, seg = 8): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, seg), material, pairs.length);
  const q = new THREE.Quaternion();
  pairs.forEach(([a, b], i) => {
    const d = b.clone().sub(a);
    const len = d.length() || 1e-6;
    m.setMatrixAt(i, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, d.divideScalar(len)), V(r, len, r)));
  });
  m.frustumCulled = false;
  return m;
}

/** 전하: 어느 쪽에서 보아도 부호가 보이는 공. 빨강이 +, 파랑이 − */
export function charge(kit: Kit, sign: 1 | -1, r = 0.24): THREE.Group {
  const g = new THREE.Group();
  g.add(kit.mesh(new THREE.SphereGeometry(r, 32, 20), kit.mat(sign > 0 ? kit.P.north : kit.P.south, { rough: 0.35, metal: 0 })));
  const [a, b] = [r * 0.44, r * 0.13];
  const marks: [P3, P3][] = [];
  for (const n of [V(1, 0, 0), V(-1, 0, 0), V(0, 0, 1), V(0, 0, -1), V(0, 1, 0), V(0, -1, 0)]) {
    const u = Math.abs(n.y) > 0.5 ? V(1, 0, 0) : V(0, 1, 0).cross(n);
    for (const d of sign > 0 ? [u, n.clone().cross(u)] : [u]) marks.push([n.clone().multiplyScalar(r * 0.97).addScaledVector(d, -a), n.clone().multiplyScalar(r * 0.97).addScaledVector(d, a)]);
  }
  g.add(struts(marks, b, kit.mat('#ffffff', { rough: 0.6, metal: 0, glow: 0.25 })));
  return g;
}

/** 속이 비치는 면(가우스면, 등전위면, 자른 면). 어느 쪽에서 보아도 보인다 */
export function veil(kit: Kit, geometry: THREE.BufferGeometry, color = kit.P.accent, opacity = 0.14): THREE.Mesh {
  return kit.mesh(geometry, kit.mat(color, { opacity, rough: 0.8, side: THREE.DoubleSide }));
}

/** 반지름 r 인 가는 고리(면의 테두리, 도는 길). 축은 y 라서 바닥에 눕는다 */
export function ring(r: number, material: THREE.Material, thick = 0.014): THREE.Mesh {
  return new THREE.Mesh(new THREE.TorusGeometry(r, thick, 8, 96).rotateX(Math.PI / 2), material);
}

/** 막대자석. +y 쪽이 N극(빨강) */
export function barMagnet(kit: Kit, w = 0.5, len = 1.6, d = 0.35): THREE.Group {
  const g = new THREE.Group();
  g.add(box(w, len / 2, d, kit.mat(kit.P.north, { rough: 0.4 }), [0, len / 4, 0]), box(w, len / 2, d, kit.mat(kit.P.south, { rough: 0.4 }), [0, -len / 4, 0]));
  return g;
}

export type Field = (p: P3, out: P3) => P3;
/** 벡터장을 따라 start 에서 step 씩 나아간 점들. back 이면 거슬러 간다. stop 이 참이거나 bound 를 벗어나면 멈춘다 */
export function trace(field: Field, start: P3, o: { step?: number; max?: number; bound?: number; back?: boolean; stop?: (p: P3) => boolean } = {}): P3[] {
  const { step = 0.05, max = 600, bound = 6, back = false, stop } = o;
  const h = back ? -step : step;
  const [e, mid] = [new Vector3(), new Vector3()];
  const p = start.clone();
  const out = [p.clone()];
  for (let i = 0; i < max; i++) {
    if (field(p, e).lengthSq() < 1e-16) break;
    mid.copy(p).addScaledVector(e.normalize(), h / 2);
    if (field(mid, e).lengthSq() < 1e-16) break;
    p.addScaledVector(e.normalize(), h);
    out.push(p.clone());
    if (p.length() > bound || stop?.(p)) break;
  }
  return out;
}

/** 점전하. q 는 부호까지 적은 전하량 */
export interface PointCharge { q: number; at: P3 }

/** 점전하들이 만드는 전계(쿨롱의 법칙에서 상수를 뺀 것) */
export function coulomb(list: readonly PointCharge[]): Field {
  const d = new Vector3();
  return (p, out) => {
    out.set(0, 0, 0);
    for (const { q, at } of list) { d.copy(p).sub(at); out.addScaledVector(d, q / d.length() ** 3); }
    return out;
  };
}

/**
 * 점전하들의 전기력선. 모두 + 에서 − 로 가고, 전하마다 나오는(들어가는) 가닥 수는 전하량에 비례한다(전하량 1 에 rings × spokes 가닥).
 * r 은 전하의 반지름. 다른 전하에 닿지 않는 선은 원점에서 bound 만큼 간 곳에서 끝난다.
 */
export function chargeLines(list: readonly PointCharge[], o: { r?: number; rings?: number; spokes?: number; bound?: number; step?: number } = {}): P3[][] {
  const { r = 0.26, rings = 4, spokes = 6, bound = 3.1, step = 0.04 } = o;
  const field = coulomb(list);
  return list.flatMap((c) => {
    const rest = list.filter((x) => x !== c);
    const touches = (p: P3, reach: number) => rest.some((x) => p.distanceTo(x.at) < reach);
    // 고리의 축은 나머지 전하의 한가운데 쪽이다
    const axis = rest.reduce((s, x) => s.add(x.at), new Vector3()).divideScalar(rest.length || 1).sub(c.at);
    const turn = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), axis.lengthSq() > 1e-9 && rest.length ? axis.normalize() : V(1, 0, 0));
    const n = Math.round(rings * Math.abs(c.q));
    return Array.from({ length: n * spokes }, (_, i) => {
      const [ring, spoke] = [Math.floor(i / spokes), i % spokes];
      const cos = 1 - (2 * ring + 1) / n; // 고리마다 같은 입체각을 맡는다
      const sin = Math.sqrt(1 - cos * cos);
      const a = ((spoke + (ring % 2) / 2) / spokes) * 2 * Math.PI;
      const start = V(cos, sin * Math.sin(a), sin * Math.cos(a)).applyQuaternion(turn).multiplyScalar(r).add(c.at);
      return trace(field, start, { step, bound, back: c.q < 0, stop: (p) => touches(p, r) });
      // 두 전하를 잇는 가닥은 + 쪽에서 한 번만 그린다
    }).filter((line) => line.length > 8 && !(c.q < 0 && touches(line[line.length - 1], r + 0.05))).map((line) => (c.q < 0 ? line.reverse() : line));
  });
}

/** 점들을 지나는 길을 길이가 같은 토막으로 다시 나눈다 */
export function evenly(points: readonly P3[], n: number, closed = false): P3[] {
  const src = closed ? [...points, points[0]] : points;
  const at = [0];
  for (let i = 1; i < src.length; i++) at.push(at[i - 1] + src[i].distanceTo(src[i - 1]));
  const total = at[at.length - 1];
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = (total * i) / n;
    while (k < src.length - 1 && at[k] < s) k++;
    return src[k - 1].clone().lerp(src[k], (s - at[k - 1]) / (at[k] - at[k - 1] || 1));
  });
}

/** 길을 따라 흐르는 구슬(전류, 물, 에너지). move(s): 시작에서 s 만큼(길 전체가 1) 흐른 모습. s 가 줄면 거꾸로 간다 */
export class Beads extends THREE.InstancedMesh {
  private readonly path: P3[];
  private readonly n: number;
  constructor(points: readonly P3[], material: THREE.Material, o: { n?: number; r?: number; closed?: boolean } = {}) {
    const { n = 10, r = 0.05, closed = false } = o;
    super(new THREE.SphereGeometry(r, 14, 10), material, n);
    this.n = n;
    this.path = evenly(points, 240, closed);
    this.frustumCulled = false;
    this.move(0);
  }
  move(s: number) {
    const m = new THREE.Matrix4();
    const p = new Vector3();
    for (let i = 0; i < this.n; i++) {
      const u = ((((i / this.n + s) % 1) + 1) % 1) * 240;
      const k = Math.min(239, Math.floor(u));
      this.setMatrixAt(i, m.makeTranslation(p.copy(this.path[k]).lerp(this.path[k + 1], u - k)));
    }
    this.instanceMatrix.needsUpdate = true;
    return this;
  }
}

/** 길 위의 화살촉. at 은 길에서의 자리(0~1) */
export function heads(points: readonly P3[], material: THREE.Material, at: readonly number[] = [0.5], size = 0.12): THREE.InstancedMesh {
  const m = new THREE.InstancedMesh(new THREE.ConeGeometry(size * 0.42, size, 14), material, at.length);
  const path = evenly(points, 200);
  at.forEach((u, i) => {
    const k = Math.min(198, Math.max(1, Math.round(u * 200)));
    m.setMatrixAt(i, new THREE.Matrix4().compose(path[k], new THREE.Quaternion().setFromUnitVectors(UP, path[k + 1].clone().sub(path[k - 1]).normalize()), V(1, 1, 1)));
  });
  m.frustumCulled = false;
  return m;
}

/** x 축을 따라 감은 코일의 길. lead 만큼 양 끝을 아래로 뺀다 */
export function helix(o: { r: number; len: number; turns: number; lead?: number }): P3[] {
  const { r, len, turns, lead = 0 } = o;
  const n = Math.round(turns * 28);
  const pts = Array.from({ length: n + 1 }, (_, i) => { const a = (i / 28) * 2 * Math.PI; return V(-len / 2 + (len * i) / n, -r * Math.cos(a), r * Math.sin(a)); });
  return lead > 0 ? [V(-len / 2, -r - lead, 0), ...pts, V(len / 2, -r - lead, 0)] : pts;
}

/** 두 점 사이에 처진 전선. sag 는 가운데가 내려간 길이 */
export function sagging(a: P3, b: P3, sag: number, n = 24): P3[] {
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return a.clone().lerp(b, u).add(V(0, -4 * sag * u * (1 - u), 0)); });
}

/** 물레로 깎은 모양(애자, 탱크, 부싱). profile 은 [반지름, 높이] 를 아래에서 위로 */
export function turned(profile: readonly (readonly [number, number])[], material: THREE.Material, seg = 48): THREE.Mesh {
  return new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), material);
}

/** 네모난 바닥 위의 높이 그림. 낮은 곳은 파랑, 0 은 회색, 높은 곳은 빨강 */
export class Surface extends THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
  private key = '';
  private readonly tint: [THREE.Color, THREE.Color, THREE.Color];
  constructor(kit: Kit, private readonly o: { w: number; d: number; n?: number; max: number }) {
    const n = o.n ?? 64;
    super(new THREE.PlaneGeometry(o.w, o.d, n, n).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, side: THREE.DoubleSide }));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.geometry.attributes.position.count * 3), 3));
    this.tint = [new THREE.Color(kit.P.south), new THREE.Color(kit.P.steel), new THREE.Color(kit.P.north)];
  }
  /** key 가 같으면 다시 세우지 않는다. f(x, z) 의 값을 max 에서 자른다 */
  set(key: string, f: (x: number, z: number) => number) {
    if (key === this.key) return this;
    this.key = key;
    const { position, color } = this.geometry.attributes;
    const c = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const h = Math.max(-this.o.max, Math.min(this.o.max, f(position.getX(i), position.getZ(i))));
      position.setY(i, h);
      c.copy(this.tint[1]).lerp(this.tint[h < 0 ? 0 : 2], Math.min(1, Math.abs(h) / this.o.max));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    position.needsUpdate = color.needsUpdate = true;
    this.geometry.computeVertexNormals();
    return this;
  }
}

/** 바닥의 모눈 */
export function grid(kit: Kit, size: number, n: number, y = 0): THREE.GridHelper {
  const g = new THREE.GridHelper(size, n, kit.P.muted, kit.P.line);
  g.position.y = y;
  return g;
}

/** 치수선: 양 끝에 촉이 있는 가는 선. 이름표는 가운데 점에 단다 */
export function dim(kit: Kit, a: P3, b: P3, color = kit.P.accent, r = 0.012): THREE.Group {
  const g = new THREE.Group();
  const mid = a.clone().add(b).multiplyScalar(0.5);
  for (const end of [a, b]) { const d = end.clone().sub(mid); g.add(kit.arrow(color, r, 0.12).set3(mid, d, d.length())); }
  return g;
}

/** 크기를 견주는 사람. h 는 키, 발밑이 원점 */
export function person(kit: Kit, h = 1.7): THREE.Group {
  const g = new THREE.Group();
  const m = kit.mat(kit.P.muted, { rough: 0.8, metal: 0 });
  const body = kit.mesh(new THREE.CapsuleGeometry(h * 0.105, h * 0.56, 6, 16), m);
  body.position.y = h * 0.385;
  const head = kit.mesh(new THREE.SphereGeometry(h * 0.085, 20, 14), m);
  head.position.y = h * 0.915;
  g.add(body, head);
  return g;
}

/** 격자 철탑. arms: [높이, 한쪽 팔 길이]. 발밑 가운데가 원점이고 팔은 x 쪽으로 뻗는다 */
export function tower(o: { h: number; base: number; top: number; arms: readonly (readonly [number, number])[] }, material: THREE.Material, r = 0.02): THREE.InstancedMesh {
  const { h, base, top, arms } = o;
  const half = (y: number) => (base + ((top - base) * y) / h) / 2;
  const corner = (y: number, k: number) => V(half(y) * (k === 0 || k === 3 ? 1 : -1), y, half(y) * (k < 2 ? 1 : -1));
  const levels = [0];
  while (levels[levels.length - 1] < h - 1e-6) levels.push(Math.min(h, levels[levels.length - 1] + Math.max(0.3, half(levels[levels.length - 1]) * 2.2)));
  const pairs: [P3, P3][] = [];
  for (let i = 0; i < levels.length - 1; i++) for (let k = 0; k < 4; k++) {
    const [y0, y1, j] = [levels[i], levels[i + 1], (k + 1) % 4];
    pairs.push([corner(y0, k), corner(y1, k)], [corner(y0, k), corner(y1, j)], [corner(y0, j), corner(y1, k)], [corner(y1, k), corner(y1, j)]);
  }
  for (const [y, len] of arms) for (const s of [1, -1]) {
    const tip = V(s * len, y, 0);
    const drop = Math.min(0.35, len * 0.3);
    for (const k of s > 0 ? [0, 3] : [1, 2]) pairs.push([corner(y, k), tip], [corner(Math.max(0, y - drop), k), tip]);
  }
  return struts(pairs, r, material, 5);
}

import * as THREE from 'three';

/** 장면이 쓰는 색. 화면 테마(밝게·어둡게)를 그대로 따른다. */
export interface Palette {
  text: string; muted: string; line: string; accent: string; bg: string; surface: string;
  a: string; b: string; c: string; north: string; south: string; force: string;
  steel: string; iron: string; copper: string; alu: string; paint: string;
}

export function readPalette(el: Element): Palette {
  const css = getComputedStyle(el);
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    text: v('--text', '#1d2330'), muted: v('--muted', '#5b6577'), line: v('--line', '#d9dee7'), accent: v('--accent', '#1d2bd8'),
    bg: v('--bg', '#f6f7f9'), surface: v('--surface', '#ffffff'),
    a: v('--ph-a', '#d9480f'), b: v('--ph-b', '#099268'), c: v('--ph-c', '#6741d9'),
    north: v('--pole-n', '#e03131'), south: v('--pole-s', '#1c7ed6'), force: v('--force', '#e64980'),
    steel: v('--m-steel', '#aeb6c2'), iron: v('--m-iron', '#7d8796'), copper: v('--m-copper', '#c97b4a'), alu: v('--m-alu', '#d5dbe3'), paint: v('--m-paint', '#4c6fae'),
  };
}

const UP = new THREE.Vector3(0, 1, 0);
const tmp = new THREE.Vector3();

/** 화살표. 길이가 0 에 가까우면 사라진다 */
export class Arrow3 extends THREE.Group {
  private shaft: THREE.Mesh;
  private head: THREE.Mesh;
  constructor(material: THREE.Material, private r = 0.03, private headLen = 0.16) {
    super();
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20), material);
    this.head = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 28), material);
    this.add(this.shaft, this.head);
  }
  /** from 에서 dir 쪽으로 len 만큼. len 이 음수면 반대로 향한다 */
  set3(from: THREE.Vector3 | [number, number, number], dir: THREE.Vector3 | [number, number, number], len: number) {
    const f = Array.isArray(from) ? tmp.fromArray(from) : from;
    this.position.copy(f);
    const d = (Array.isArray(dir) ? new THREE.Vector3().fromArray(dir) : dir.clone()).normalize();
    if (len < 0) d.negate();
    const L = Math.abs(len);
    this.visible = L > 0.02;
    this.quaternion.setFromUnitVectors(UP, d);
    const h = Math.min(this.headLen, L * 0.55);
    const k = Math.min(1, L / (this.headLen * 1.6));
    this.shaft.scale.set(this.r * k, Math.max(1e-4, L - h), this.r * k);
    this.shaft.position.set(0, (L - h) / 2, 0);
    this.head.scale.set(this.r * 2.6 * k, h, this.r * 2.6 * k);
    this.head.position.set(0, L - h / 2, 0);
    return this;
  }
}

export interface Kit {
  P: Palette;
  /** 물감: 이름이 같으면 한 번만 만든다 */
  mat(color: string, o?: { metal?: number; rough?: number; opacity?: number; glow?: number; flat?: boolean; side?: THREE.Side }): THREE.MeshStandardMaterial;
  mesh(geo: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh;
  arrow(color: string, r?: number, head?: number): Arrow3;
  /** 점들을 지나는 매끄러운 관(전선, 자속선) */
  tube(points: THREE.Vector3[], r: number, material: THREE.Material, closed?: boolean, steps?: number): THREE.Mesh;
  /** 철판을 쌓은 무늬(z 방향으로 겹친 줄) */
  laminated(color: string, perUnit?: number): THREE.MeshStandardMaterial;
}

export function makeKit(P: Palette): Kit {
  const cache = new Map<string, THREE.MeshStandardMaterial>();
  const mat: Kit['mat'] = (color, o = {}) => {
    const key = color + JSON.stringify(o);
    let m = cache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color, metalness: o.metal ?? 0.1, roughness: o.rough ?? 0.55, flatShading: o.flat ?? false, side: o.side ?? THREE.FrontSide,
        transparent: (o.opacity ?? 1) < 1, opacity: o.opacity ?? 1, depthWrite: (o.opacity ?? 1) >= 1,
        emissive: o.glow ? new THREE.Color(color) : new THREE.Color(0), emissiveIntensity: o.glow ?? 0,
      });
      cache.set(key, m);
    }
    return m;
  };
  const kit: Kit = {
    P, mat,
    mesh: (geo, material) => new THREE.Mesh(geo, material),
    arrow: (color, r, head) => new Arrow3(mat(color, { rough: 0.45, metal: 0, glow: 0.25 }), r, head),
    tube: (points, r, material, closed = false, steps = points.length * 6) =>
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed, 'catmullrom', 0.2), steps, r, 10, closed), material),
    laminated: (color, perUnit = 26) => {
      const m = mat(color, { metal: 0.55, rough: 0.5 }).clone();
      if (typeof document !== 'undefined') {
        const c = document.createElement('canvas'); c.width = 4; c.height = 16;
        const g = c.getContext('2d');
        if (g) {
          g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 16); g.fillStyle = '#9aa1ad'; g.fillRect(0, 0, 4, 4);
          const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, perUnit); tex.anisotropy = 8;
          m.map = tex;
        }
      }
      return m;
    },
  };
  return kit;
}

const pol = (r: number, a: number) => new THREE.Vector2(r * Math.cos(a), r * Math.sin(a));
/** 반지름 r 의 호를 잘게 나눈 점들(양 끝 포함) */
export function arcPoints(r: number, a0: number, a1: number, step = 0.04): THREE.Vector2[] {
  const n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / step));
  return Array.from({ length: n + 1 }, (_, i) => pol(r, a0 + ((a1 - a0) * i) / n));
}

/** 안쪽에 홈이 난 고리(고정자 철심). from~to 만 남기면 잘라 낸 모양이 된다. 홈의 가운데 각은 first + k·2π/n */
export function slottedRing(o: { rIn: number; rOut: number; rSlot: number; n: number; width: number; first?: number; from?: number; to?: number }): THREE.Shape {
  const { rIn, rOut, rSlot, n, width, first = 0, from = 0, to = 2 * Math.PI } = o;
  const inner: THREE.Vector2[] = [];
  const half = width / 2;
  const pitch = (2 * Math.PI) / n;
  let a = from;
  const k0 = Math.ceil((from - first + half) / pitch - 1e-9);
  for (let k = k0; first + k * pitch + half <= to + 1e-9; k++) {
    const s = first + k * pitch;
    inner.push(...arcPoints(rIn, a, s - half), pol(rSlot, s - half * (rIn / rSlot)), pol(rSlot, s + half * (rIn / rSlot)));
    a = s + half;
  }
  inner.push(...arcPoints(rIn, a, to));
  if (to - from >= 2 * Math.PI - 1e-6) {
    const shape = new THREE.Shape(arcPoints(rOut, 0, 2 * Math.PI).slice(0, -1));
    shape.holes.push(new THREE.Path(inner.slice(0, -1).reverse()));
    return shape;
  }
  return new THREE.Shape([...arcPoints(rOut, from, to), ...inner.reverse()]);
}

/** 바깥쪽에 홈이 난 원판(회전자 철심) */
export function slottedDisc(o: { r: number; rSlot: number; n: number; width: number; rHole?: number; first?: number }): THREE.Shape {
  const { r, rSlot, n, width, rHole = 0, first = 0 } = o;
  const pts: THREE.Vector2[] = [];
  const pitch = (2 * Math.PI) / n;
  const half = width / 2;
  for (let k = 0; k < n; k++) {
    const s = first + k * pitch;
    pts.push(pol(r, s - half), pol(rSlot, s - half * (r / rSlot)), pol(rSlot, s + half * (r / rSlot)), ...arcPoints(r, s + half, s + pitch - half).slice(0, -1));
  }
  const shape = new THREE.Shape(pts);
  if (rHole > 0) shape.holes.push(new THREE.Path(arcPoints(rHole, 0, 2 * Math.PI, 0.12).slice(0, -1).reverse()));
  return shape;
}
export function ringShape(rIn: number, rOut: number, from = 0, to = 2 * Math.PI): THREE.Shape {
  if (to - from >= 2 * Math.PI - 1e-6) {
    const s = new THREE.Shape(arcPoints(rOut, 0, 2 * Math.PI).slice(0, -1));
    if (rIn > 0) s.holes.push(new THREE.Path(arcPoints(rIn, 0, 2 * Math.PI).slice(0, -1).reverse()));
    return s;
  }
  return new THREE.Shape([...arcPoints(rOut, from, to), ...arcPoints(rIn, from, to).reverse()]);
}
/** 2차원 모양을 z 방향으로 len 만큼 늘인다. 가운데가 z = 0 */
export function extrude(shape: THREE.Shape, len: number, steps = 1): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, { depth: len, steps, bevelEnabled: false, curveSegments: 24 });
  g.translate(0, 0, -len / 2);
  return g;
}
/** z 축을 따라 누운 원기둥 */
export function rod(r: number, len: number, seg = 40): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(r, r, len, seg).rotateX(Math.PI / 2);
}
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export { THREE };

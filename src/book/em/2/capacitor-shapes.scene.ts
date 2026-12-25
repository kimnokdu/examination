import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, V, type Kit } from '../../../stage/kit';
import { box, dim, trace } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import type { CapacitorShape } from './capacitance.math';

export interface ShapeParams { shape: CapacitorShape }
/** 그림에서의 치수 */
export const PLATE = { gap: 1.6, size: 2.6 };
export const BALLS = { a: 0.6, b: 1.9 };
export const COAX = { a: 0.4, b: 1.7, len: 3.4 };
export const WIRES = { a: 0.16, d: 2.2, len: 2.8 };

type P3 = THREE.Vector3;
/** 평행판 사이의 선: 어디서나 고르게 곧다 */
export function plateLines(): P3[][] {
  const at = [-1, -0.5, 0, 0.5, 1];
  return at.flatMap((y) => at.map((z) => [V(-PLATE.gap / 2, y, z), V(PLATE.gap / 2, y, z)]));
}
/** 동심구의 선: 뒤쪽 반과 앞뒤를 가르는 면에서 중심으로부터 곧게 뻗는다 */
export function sphereLines(): P3[][] {
  const out: P3[][] = [];
  const ray = (v: P3) => out.push([v.clone().multiplyScalar(BALLS.a), v.clone().multiplyScalar(BALLS.b)]);
  for (let i = 0; i < 12; i++) ray(V(Math.cos((i / 12) * 2 * Math.PI), Math.sin((i / 12) * 2 * Math.PI), 0));
  for (const lat of [-45, 0, 45]) for (const lon of [-45, -90, -135]) {
    const [p, t] = [(lat * Math.PI) / 180, (lon * Math.PI) / 180];
    ray(V(Math.cos(p) * Math.cos(t), Math.sin(p), Math.cos(p) * Math.sin(t)));
  }
  return out;
}
/** 동축의 선: 단면마다 축에서 곧게 뻗는다 */
export function coaxLines(): P3[][] {
  return [-1.2, -0.4, 0.4, 1.2].flatMap((x) => [90, 135, 180, 225, 270].map((deg) => {
    const t = (deg * Math.PI) / 180;
    const dir = V(0, Math.sin(t), Math.cos(t));
    return [V(x, 0, 0).addScaledVector(dir, COAX.a), V(x, 0, 0).addScaledVector(dir, COAX.b)];
  }));
}
/** 두 전선의 선: 단면에서 + 선을 떠나 − 선에 닿는다(가는 선전하 둘로 본 전계) */
export function wireLines(): P3[][] {
  const half = WIRES.d / 2;
  const field = (p: P3, out: P3) => {
    out.set(0, 0, 0);
    for (const [q, x] of [[1, -half], [-1, half]]) { const dx = p.x - x, r2 = dx * dx + p.y * p.y; out.x += (q * dx) / r2; out.y += (q * p.y) / r2; }
    return out;
  };
  return [0, 30, 60, 90, 120, -30, -60, -90, -120].flatMap((deg) => {
    const t = (deg * Math.PI) / 180;
    const line = trace(field, V(-half + WIRES.a * Math.cos(t), WIRES.a * Math.sin(t), 0), { step: 0.03, bound: 3.2, max: 900, stop: (p) => Math.hypot(p.x - half, p.y) < WIRES.a });
    return [-0.9, 0, 0.9].map((z) => line.map((p) => V(p.x, p.y, z)));
  });
}

/** 콘덴서 네 가지의 전극과 전기력선. 빨강 전극에 +Q, 파랑 전극에 −Q */
export default function capacitorShapes(k: Kit): Scene3D<ShapeParams> {
  const { P } = k;
  const root = new THREE.Group();
  const plus = k.mat(P.north, { rough: 0.4, side: THREE.DoubleSide });
  const minus = k.mat(P.south, { rough: 0.4, side: THREE.DoubleSide, opacity: 0.45 });
  const lineMat = k.mat(P.accent, { rough: 0.6, glow: 0.2 });
  const cone = new THREE.ConeGeometry(0.06, 0.16, 12);
  const group = (shape: CapacitorShape, lines: P3[][], parts: THREE.Object3D[]) => {
    const g = new THREE.Group();
    g.add(...parts);
    const tubes: THREE.BufferGeometry[] = [];
    const heads = new THREE.InstancedMesh(cone, lineMat, lines.length);
    heads.frustumCulled = false;
    lines.forEach((l, i) => {
      const thin = l.length === 2 ? l : l.filter((_, j) => j % 4 === 0 || j === l.length - 1);
      const curve = thin.length === 2 ? new THREE.LineCurve3(thin[0], thin[1]) : new THREE.CatmullRomCurve3(thin);
      tubes.push(new THREE.TubeGeometry(curve, thin.length * 2, 0.012, 6));
      const dir = curve.getTangentAt(0.55);
      heads.setMatrixAt(i, new THREE.Matrix4().compose(curve.getPointAt(0.55), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), V(1, 1, 1)));
    });
    g.add(k.mesh(mergeGeometries(tubes), lineMat), heads);
    for (const t of tubes) t.dispose();
    root.add(g);
    return { shape, g };
  };

  const { gap, size } = PLATE;
  const low = -size / 2 - 0.2;
  const tube = (r: number, len: number, half: boolean) => new THREE.CylinderGeometry(r, r, len, 64, 1, half, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2);
  // 원기둥을 눕힌다: 동축은 x 축, 두 전선은 z 축. 반쪽 원통은 z ≤ 0 쪽이 남는다
  const inner = k.mesh(tube(COAX.a, COAX.len + 0.3, false).rotateZ(Math.PI / 2), plus);
  const outer = k.mesh(tube(COAX.b, COAX.len, true).rotateZ(Math.PI / 2), minus);
  const wire = (x: number, m: THREE.Material) => { const w = k.mesh(tube(WIRES.a, WIRES.len, false).rotateX(Math.PI / 2), m); w.position.x = x; return w; };
  const solid = k.mat(P.south, { rough: 0.4 });

  const all = [
    group('plates', plateLines(), [
      box(0.1, size, size, plus, [-gap / 2 - 0.05, 0, 0]),
      box(0.1, size, size, minus, [gap / 2 + 0.05, 0, 0]),
      dim(k, V(-gap / 2, low, size / 2), V(gap / 2, low, size / 2), P.text),
    ]),
    group('spheres', sphereLines(), [
      k.mesh(new THREE.SphereGeometry(BALLS.a, 40, 28), plus),
      k.mesh(new THREE.SphereGeometry(BALLS.b, 64, 40, Math.PI, Math.PI), minus),
      dim(k, V(0, 0, BALLS.a + 0.05), V(BALLS.a, 0, BALLS.a + 0.05), P.text),
      dim(k, V(0, 0, 0.02), V(BALLS.b * Math.cos(-0.262), BALLS.b * Math.sin(-0.262), 0.02), P.text),
    ]),
    group('coax', coaxLines(), [
      inner, outer,
      dim(k, V(COAX.len / 2 + 0.2, 0, 0), V(COAX.len / 2 + 0.2, COAX.a, 0), P.text),
      dim(k, V(-COAX.len / 2 - 0.2, 0, 0), V(-COAX.len / 2 - 0.2, -COAX.b, 0), P.text),
    ]),
    group('wires', wireLines(), [
      wire(-WIRES.d / 2, plus), wire(WIRES.d / 2, solid),
      dim(k, V(-WIRES.d / 2, 0, WIRES.len / 2 + 0.25), V(WIRES.d / 2, 0, WIRES.len / 2 + 0.25), P.text),
    ]),
  ];
  const only = (s: CapacitorShape) => (p: ShapeParams) => p.shape === s;

  return {
    view: { az: 26, el: 20, dist: 11 },
    object: root,
    labels: [
      { text: '+Q', at: [-gap / 2, size / 2 + 0.3, 0], color: '--pole-n', show: only('plates') },
      { text: '−Q', at: [gap / 2, size / 2 + 0.3, 0], color: '--pole-s', show: only('plates') },
      { text: 'd', at: [0, low - 0.3, size / 2], show: only('plates') },
      { text: '넓이 S', at: [gap / 2 + 0.1, -0.4, size / 2], off: [30, 0], show: only('plates') },
      { text: '+Q', at: [0, BALLS.a + 0.25, 0.3], color: '--pole-n', show: only('spheres') },
      { text: '−Q', at: [0, BALLS.b + 0.25, 0], color: '--pole-s', show: only('spheres') },
      { text: 'a', at: [BALLS.a / 2, -0.25, BALLS.a + 0.05], show: only('spheres') },
      { text: 'b', at: [1.3, -0.65, 0], show: only('spheres') },
      { text: '+Q', at: [0, COAX.a + 0.25, 0.3], color: '--pole-n', show: only('coax') },
      { text: '−Q', at: [0, COAX.b + 0.25, 0], color: '--pole-s', show: only('coax') },
      { text: 'a', at: [COAX.len / 2 + 0.2, COAX.a / 2, 0], off: [14, 0], show: only('coax') },
      { text: 'b', at: [-COAX.len / 2 - 0.2, -COAX.b / 2, 0], off: [-14, 0], show: only('coax') },
      { text: '+λ', at: [-WIRES.d / 2, 0.45, WIRES.len / 2], color: '--pole-n', show: only('wires') },
      { text: '−λ', at: [WIRES.d / 2, 0.45, WIRES.len / 2], color: '--pole-s', show: only('wires') },
      { text: 'd', at: [0, -0.3, WIRES.len / 2 + 0.25], show: only('wires') },
      { text: '반지름 a', at: [WIRES.d / 2, -0.4, WIRES.len / 2], off: [16, 8], show: only('wires') },
    ],
    update(_, p) {
      for (const s of all) s.g.visible = s.shape === p.shape;
    },
  };
}

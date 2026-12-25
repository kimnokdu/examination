import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { centers, lines, solve, surfaceField, type Pair } from './two-conductor.math';

export interface TwoSpheresParams { q1: number; q2: number; d: number }
export const RADII = { a: 0.3, b: 0.2 };
/** 1 m 를 S 로 그린다 */
export const S = 2.1;
/** 선 하나의 전속(V·m). 1 nC(9 V·m)에서 4평면 × 7 가닥 */
export const UNIT = 9 / 7;
/** 색이 가장 짙어지는 겉면 전계(V/m) */
const FULL = 270;
/** 옆에서 볼 때 뒤에 선 구의 이름이 앞의 구 위에 겹치므로 흐려지게 한다 */
const FACE: [number, number, number][] = [[-0.35, 0.94, 0], [0.35, 0.94, 0]];
export const pairOf = (d: number): Pair => ({ ...RADII, d });

/** 두 도체구. 겉면의 색은 그 자리의 면전하밀도(빨강 +, 파랑 −), 선은 전기력선 */
export default function twoSpheres(k: Kit): Scene3D<TwoSpheresParams> {
  const { P } = k;
  const root = new THREE.Group();
  // 전하가 없는 곳은 색기가 없는 밝은 회색이라야 옅은 파랑과 빨강이 드러난다
  const [zero, plus, minus] = ['#d2d2d2', P.north, P.south].map((c) => new THREE.Color(c));
  const skin = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const balls = [RADII.a, RADII.b].map((r) => {
    const geo = new THREE.SphereGeometry(r * S, 64, 40).rotateZ(-Math.PI / 2);
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
    const m = k.mesh(geo, skin);
    root.add(m);
    return m;
  });
  const lineMat = k.mat(P.accent, { rough: 0.6, glow: 0.2 });
  const cone = new THREE.ConeGeometry(0.045, 0.13, 10);
  const c = new THREE.Color();
  const tops = [new THREE.Object3D(), new THREE.Object3D()], bottoms = [new THREE.Object3D(), new THREE.Object3D()];
  root.add(...tops, ...bottoms);
  let shown = '';
  let drawn: THREE.Object3D[] = [];
  const build = ({ q1, q2, d }: TwoSpheresParams) => {
    for (const o of drawn) { root.remove(o); if (o instanceof THREE.InstancedMesh) o.dispose(); else if (o instanceof THREE.Mesh) o.geometry.dispose(); }
    drawn = [];
    const pair = pairOf(d);
    const { points } = solve(pair, q1, q2);
    balls.forEach((m, i) => {
      m.position.x = centers(pair)[i] * S;
      const R = [RADII.a, RADII.b][i] * S;
      const { position, color } = m.geometry.attributes;
      for (let v = 0; v < position.count; v++) {
        const th = Math.acos(Math.max(-1, Math.min(1, position.getX(v) / R)));
        const e = surfaceField(pair, points, i as 0 | 1, th);
        c.copy(zero).lerp(e < 0 ? minus : plus, Math.min(1, Math.abs(e) / FULL) ** 0.75);
        // 빛을 받는 재질은 밝은 점과 그늘이 색의 차이를 덮는다. 둥글게 보일 만큼만 위아래로 어둡게 한다
        c.multiplyScalar(0.88 + (0.12 * position.getY(v)) / R);
        color.setXYZ(v, c.r, c.g, c.b);
      }
      color.needsUpdate = true;
      tops[i].position.set(centers(pair)[i] * S, R + 0.32, 0);
      bottoms[i].position.set(centers(pair)[i] * S, -R - 0.3, 0);
    });
    const tubes: THREE.BufferGeometry[] = [];
    const tips: THREE.Matrix4[] = [];
    for (const l of lines(pair, points, UNIT)) for (let turn = 0; turn < 4; turn++) {
      const [cs, sn] = [Math.cos((turn * Math.PI) / 2 + 0.35), Math.sin((turn * Math.PI) / 2 + 0.35)];
      const pts = l.filter((_, i) => i % 5 === 0 || i === l.length - 1).map(([x, h]) => V(x * S, h * cs * S, h * sn * S));
      if (pts.length < 2) continue;
      tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 0.009, 5));
      const j = Math.max(1, Math.floor(pts.length * 0.4));
      const dir = pts[j].clone().sub(pts[j - 1]).normalize();
      tips.push(new THREE.Matrix4().compose(pts[j], new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), V(1, 1, 1)));
    }
    if (!tubes.length) return;
    const net = k.mesh(mergeGeometries(tubes), lineMat);
    for (const t of tubes) t.dispose();
    const heads = new THREE.InstancedMesh(cone, lineMat, tips.length);
    tips.forEach((m, i) => heads.setMatrixAt(i, m));
    heads.frustumCulled = false;
    drawn = [net, heads];
    root.add(net, heads);
  };
  const volts = (p: TwoSpheresParams, i: 0 | 1) => solve(pairOf(p.d), p.q1, p.q2).v[i].toFixed(1).replace('-', '−').replace(/^−0\.0$/, '0.0');
  const nc = (q: number) => (q === 0 ? '0' : `${q > 0 ? '+' : '−'}${Math.abs(q)} nC`);
  return {
    view: { az: 0, el: 14, dist: 10.5 },
    object: root,
    labels: [
      { text: (_, p) => `V₁ = ${volts(p, 0)} V`, at: tops[0], facing: FACE[0] },
      { text: (_, p) => `V₂ = ${volts(p, 1)} V`, at: tops[1], facing: FACE[1] },
      { text: (_, p) => `Q₁ = ${nc(p.q1)}`, at: bottoms[0], facing: FACE[0] },
      { text: (_, p) => `Q₂ = ${nc(p.q2)}`, at: bottoms[1], facing: FACE[1] },
    ],
    update(_, p) {
      const key = `${p.q1} ${p.q2} ${p.d}`;
      if (key !== shown) { shown = key; build(p); }
    },
  };
}

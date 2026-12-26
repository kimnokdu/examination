/** 1-1, 1-2 의 발전소 장면이 함께 쓰는 부품: 물, 땅과 댐, 수차와 발전기, 발전소 건물 */
import { extrude, THREE, V, type Kit } from '../../../../stage/kit';
import { box, turned } from '../../../../stage/parts';

/** 물의 색은 --pole-s. 세 절이 같이 쓴다 */
export const water = (k: Kit, opacity = 0.5) => k.mat(k.P.south, { opacity, rough: 0.25, metal: 0 });
export const bead = (k: Kit) => k.mat(k.P.south, { rough: 0.3, metal: 0, glow: 0.45 });

/** 옆모습(x, y)을 z0 에서 z1 까지 늘인 덩어리(땅, 댐) */
export function slab(points: readonly (readonly [number, number])[], z0: number, z1: number, material: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(extrude(new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y))), z1 - z0), material);
  m.position.z = (z0 + z1) / 2;
  return m;
}

/** 수차(아래)와 발전기(위)를 세로축에 끼운 것. 원점은 수차의 가운데. spin 을 y 축으로 돌린다 */
export function turbineSet(k: Kit, up = 0.85): { group: THREE.Group; spin: THREE.Group } {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  const steel = k.mat(k.P.steel, { metal: 0.55, rough: 0.35 });
  spin.add(turned([[0.02, -0.14], [0.12, -0.1], [0.17, 0.05], [0.13, 0.1], [0.02, 0.1]], steel, 24));
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9;
    const blade = box(0.035, 0.17, 0.17, steel, [Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24], 0);
    blade.rotation.y = a;
    spin.add(blade);
  }
  spin.add(turned([[0.045, 0.08], [0.045, up]], steel, 16));
  // 발전기 회전자: 돌극 8개
  const iron = k.mat(k.P.iron, { metal: 0.45, rough: 0.55 });
  const hub = turned([[0.02, -0.1], [0.2, -0.1], [0.2, 0.1], [0.02, 0.1]], iron, 24);
  hub.position.y = up + 0.1;
  spin.add(hub);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const pole = box(0.1, 0.18, 0.14, k.mat(k.P.copper, { metal: 0.3, rough: 0.45 }), [Math.sin(a) * 0.25, up + 0.1, Math.cos(a) * 0.25], 0.02);
    pole.rotation.y = a;
    spin.add(pole);
  }
  group.add(spin);
  // 발전기 고정자: 속이 비치는 통
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 40, 1, true), k.mat(k.P.muted, { opacity: 0.35, side: THREE.DoubleSide }));
  shell.position.y = up + 0.1;
  group.add(shell);
  return { group, spin };
}

/** 점들을 지나는 속이 비치는 관 */
export function pipe(k: Kit, points: THREE.Vector3[], r: number): THREE.Mesh {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < points.length; i++) curve.add(new THREE.LineCurve3(points[i - 1], points[i]));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 120, r, 14, false), k.mat(k.P.steel, { opacity: 0.32, metal: 0.3, side: THREE.DoubleSide }));
}

/** 모서리를 둥글게 꺾은 길. 구슬이 흐를 자리 */
export function bent(points: THREE.Vector3[], round = 0.3): THREE.Vector3[] {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const s = b.clone().add(a.clone().sub(b).setLength(Math.min(round, a.distanceTo(b) / 2)));
    const e = b.clone().add(c.clone().sub(b).setLength(Math.min(round, c.distanceTo(b) / 2)));
    const q = new THREE.QuadraticBezierCurve3(s, b, e);
    out.push(...q.getPoints(8));
  }
  out.push(points[points.length - 1]);
  return out;
}

/** 물레방 꼴의 나선형 수조(케이싱): θ 가 커질수록 가늘어진다. 위에서 보아 반시계 방향(+y 둘레) */
export function spiral(k: Kit, R: number, r0: number, material: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const N = 24;
  const at = (i: number) => {
    const th = (i / N) * Math.PI * 1.85;
    const r = r0 * (1 - 0.7 * (i / N));
    const c = R - r0 + r;
    return { p: V(c * Math.sin(th), 0, c * Math.cos(th)), r };
  };
  for (let i = 0; i < N; i++) {
    const [a, b] = [at(i), at(i + 1)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a.p, b.p.clone().lerp(a.p, -0.04)), 1, (a.r + b.r) / 2, 14, false), material));
  }
  return g;
}

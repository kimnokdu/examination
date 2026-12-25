import { arcPoints, extrude, ringShape, rod, slottedRing, THREE, V, type Kit } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import { CARBON } from '../1/dc-emf.math';
import { TAU, type PhaseName } from './sync-machine.math';

/** 동기기 장면들이 함께 쓰는 부품. N극은 회전자의 0° 쪽, a 도체는 90° 자리다(전기각) */

/** 둘레에 놓이는 상대의 차례(반시계). +는 앞으로 나오는 쪽을 양으로 잡은 변 */
export const BELTS: readonly (readonly [PhaseName, 1 | -1])[] = [['a', 1], ['c', -1], ['b', 1], ['a', -1], ['c', 1], ['b', -1]];

export interface StatorSize { poles: number; q: number; rIn: number; rOut: number; L: number; cut?: [number, number] }
const slotDepth = (s: StatorSize) => (s.rOut - s.rIn) * 0.42;
/** 상대 k 의 i 번째 홈의 각 */
export const slotAngle = (s: StatorSize, k: number, i = 0) => (Math.PI / 2 + ((k + (i - (s.q - 1) / 2) / s.q) * Math.PI) / 3) / (s.poles / 2);

export function statorCore(k: Kit, s: StatorSize) {
  const n = 3 * s.poles * s.q;
  const shape = slottedRing({ rIn: s.rIn, rOut: s.rOut, rSlot: s.rIn + slotDepth(s), n, width: (0.42 * TAU) / n, first: slotAngle(s, 0) % (TAU / n), ...(s.cut ? { from: s.cut[0], to: s.cut[1] } : {}) });
  return new THREE.Mesh(extrude(shape, s.L), [k.mat(k.P.steel, { metal: 0.35, rough: 0.6 }), k.laminated(k.P.steel)]);
}

/** 3상 전절권의 코일. front 가 false 면 앞쪽 끝을 잇지 않아 도체의 끝이 보인다 */
export function statorCoils(k: Kit, s: StatorSize, color: Record<PhaseName, string>, r: number, front = true) {
  const g = new THREE.Group();
  const coils: { ph: PhaseName; obj: THREE.Mesh }[] = [];
  const rs = s.rIn + slotDepth(s) * 0.55;
  const at = (a: number, z: number, rad = rs) => V(rad * Math.cos(a), rad * Math.sin(a), z);
  (['a', 'b', 'c'] as const).forEach((ph, n) => {
    const m = k.mat(color[ph], { rough: 0.4, metal: 0.2 });
    for (let pair = 0; pair < s.poles / 2; pair++) for (let i = 0; i < s.q; i++) {
      const [a0, a1] = [slotAngle(s, pair * 6 + 2 * n, i), slotAngle(s, pair * 6 + 2 * n + 3, i)];
      // 끝부분은 상마다 다른 높이로 지나가 서로 뚫지 않는다
      const z = s.L / 2 + 0.12 + n * 0.13 + i * 0.03;
      const over = (side: 1 | -1) => Array.from({ length: 9 }, (_, j) => at(a0 + ((a1 - a0) * j) / 8, side * z, rs + (s.rOut - rs) * 0.25));
      const back = [at(a1, -s.L / 2), ...over(-1).reverse(), at(a0, -s.L / 2)];
      const pts = front ? [at(a0, 0), at(a0, s.L / 2), ...over(1), at(a1, s.L / 2), at(a1, 0), ...back] : [at(a1, s.L / 2 + 0.12), at(a1, 0), ...back, at(a0, 0), at(a0, s.L / 2 + 0.12)];
      const obj = k.tube(pts, r, m, front, 180);
      g.add(obj); coils.push({ ph, obj });
    }
  });
  return { group: g, coils, radius: rs };
}

/** 도체 끝의 전류 표시. 점은 앞으로 나오는 쪽, 가위표는 들어가는 쪽이고 크기는 전류(기전력)의 크기 */
export function endMark(k: Kit, r: number, color: string) {
  const g = new THREE.Group();
  const ink = k.mat('#ffffff', { rough: 0.8, glow: 0.6 });
  const cap = k.mesh(rod(r, 0.06, 28), k.mat(color, { rough: 0.45, metal: 0.2 }));
  const dot = k.mesh(new THREE.SphereGeometry(r * 0.5, 18, 12).scale(1, 1, 0.4), ink);
  const cross = new THREE.Group();
  for (const a of [Math.PI / 4, -Math.PI / 4]) { const b = k.mesh(new THREE.BoxGeometry(r * 1.6, r * 0.34, 0.012), ink); b.rotation.z = a; cross.add(b); }
  dot.position.z = cross.position.z = 0.036;
  g.add(cap, dot, cross);
  return { group: g, set(v: number) {
    dot.visible = v > 0.04; cross.visible = v < -0.04;
    dot.scale.setScalar(0.35 + 0.65 * Math.min(1, Math.abs(v))); cross.scale.copy(dot.scale);
  } };
}

/** 돌극형 회전자: 튀어나온 자극에 계자권선을 감았다. 자극의 극성은 N, S 가 번갈아 놓인다 */
export function salientRotor(k: Kit, o: { poles: number; r: number; hub: number; L: number }) {
  const { P } = k;
  const g = new THREE.Group();
  const iron = k.mat(P.iron, { metal: 0.35, rough: 0.6 });
  const copper = k.mat(P.copper, { metal: 0.4, rough: 0.4 });
  g.add(k.mesh(rod(o.hub, o.L, 64), iron));
  const half = (0.64 * Math.PI) / o.poles;
  const shoe = 0.13 * o.r;
  const w = 2 * o.r * Math.sin(half) * 0.52;
  const h = o.r - shoe - o.hub;
  for (let i = 0; i < o.poles; i++) {
    const p = new THREE.Group();
    p.rotation.z = (i * TAU) / o.poles;
    const tip = new THREE.Mesh(extrude(ringShape(o.r - shoe, o.r, -half, half), o.L), k.mat(i % 2 ? P.south : P.north, { rough: 0.45 }));
    const body = box(h + 0.1 * o.r, w, o.L * 0.94, iron, [o.hub + h / 2, 0, 0], 0.01);
    p.add(tip, body);
    const t = w * 0.3;
    for (const side of [1, -1]) p.add(box(h * 0.72, t, o.L + 2 * t, copper, [o.hub + h * 0.56, side * (w / 2 + t / 2), 0], 0.02), box(h * 0.72, w + 2 * t, t, copper, [o.hub + h * 0.56, 0, side * (o.L / 2 + t / 2)], 0.02));
    g.add(p);
  }
  return g;
}

/** 원통형 2극 회전자의 계자 도체가 놓이는 각. 앞의 반은 앞으로 나오는 전류, 뒤의 반은 들어가는 전류(N극이 0°) */
export const FIELD_SLOTS = [-40, -20, 0, 20, 40].map((d) => ((90 + d) * Math.PI) / 180);
/** 원통형(비돌극형) 2극 회전자: 둥근 철심의 홈에 계자권선을 넣었다 */
export function roundRotor(k: Kit, o: { r: number; L: number }) {
  const { P } = k;
  const g = new THREE.Group();
  const all = [...FIELD_SLOTS, ...FIELD_SLOTS.map((a) => a + Math.PI)];
  const pts: THREE.Vector2[] = [];
  const hw = 0.09;
  all.forEach((a, i) => {
    const next = i + 1 < all.length ? all[i + 1] : all[0] + TAU;
    const at = (r: number, b: number) => new THREE.Vector2(r * Math.cos(b), r * Math.sin(b));
    pts.push(at(o.r, a - hw), at(o.r * 0.78, a - hw), at(o.r * 0.78, a + hw), ...arcPoints(o.r, a + hw, next - hw).slice(0, -1));
  });
  g.add(new THREE.Mesh(extrude(new THREE.Shape(pts), o.L), k.mat(P.iron, { metal: 0.35, rough: 0.6 })));
  const copper = k.mat(P.copper, { metal: 0.4, rough: 0.4 });
  for (const a of all) { const b = box(o.r * 0.16, o.r * 0.13, o.L + 0.1, copper, [Math.cos(a) * o.r * 0.87, Math.sin(a) * o.r * 0.87, 0], 0.01); b.rotation.z = a; g.add(b); }
  // 자극 면: 홈이 없는 넓은 이
  for (const i of [0, 1]) { const f = new THREE.Mesh(extrude(ringShape(o.r * 0.9, o.r + 0.006, i * Math.PI - 0.66, i * Math.PI + 0.66), o.L + 0.02), k.mat(i ? P.south : P.north, { rough: 0.45 })); g.add(f); }
  return g;
}

/** 계자에 직류를 넣는 슬립링 두 개와 브러시. rings 만 회전자와 함께 돈다 */
export function slipRings(k: Kit, z: number, r = 0.3) {
  const rings = new THREE.Group();
  const brushes = new THREE.Group();
  for (const i of [0, 1]) {
    const m = new THREE.Mesh(extrude(ringShape(r * 0.6, r), 0.13), k.mat(k.P.copper, { metal: 0.85, rough: 0.25 }));
    m.position.z = z - i * 0.26;
    rings.add(m);
    brushes.add(box(0.13, 0.3, 0.11, k.mat(CARBON, { rough: 0.9 }), [0, r + 0.15, z - i * 0.26], 0.01));
  }
  return { rings, brushes };
}

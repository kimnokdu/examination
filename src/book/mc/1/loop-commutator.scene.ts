import { arcPoints, extrude, ringShape, rod, THREE, V } from '../../../stage/kit';
import { Beads, box, heads, veil } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { brushEmf, CARBON, coilCharge, coilEmf, conductorAt, conductorEmf, conductorWay, loadCharge, sideAngle, TAU, TURN } from './dc-emf.math';

export interface LoopParams { kind: 'commutator' | 'rings'; show: { way: boolean; emf: boolean; load: boolean } }
const R = 0.82;
const BACK = -1.25;
const FRONT = 0.95;
/** 정류자(또는 슬립링)의 자리와 반지름 */
const [CZ, CR] = [1.75, 0.34];
const RING_Z = [1.5, 2.0] as const;
const LOAD_Y = -1.75;

/** 두 극 사이에서 도는 코일 하나. 도체 1의 앞쪽 끝은 정류자편 1(또는 슬립링 1)에 이어진다 */
const loopScene: SceneFactory<LoopParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const spin = new THREE.Group();
  const flowMat = mat(P.accent, { glow: 0.35, rough: 0.4 });
  // 자극: 안쪽 면을 둥글게 판 덩어리
  const pole = (side: 1 | -1, color: string) => {
    const s = new THREE.Shape([...arcPoints(1.08, -0.85, 0.85), new THREE.Vector2(1.95, 0.81), new THREE.Vector2(1.95, -0.81)]);
    const m = new THREE.Mesh(extrude(s, 1.9), mat(color, { rough: 0.45, opacity: 0.42, side: THREE.DoubleSide }));
    m.rotation.z = side < 0 ? Math.PI : 0;
    m.position.z = -0.15;
    return m;
  };
  root.add(pole(-1, P.north), pole(1, P.south));
  const field = [-0.55, 0.55].flatMap((y) => [-0.7, 0.4].map((z) => kit.arrow(P.b, 0.018, 0.13).set3([-0.88, y, z], [1, 0, 0], 1.76)));
  root.add(...field);

  // 코일: 도체 1은 구리색, 도체 2는 회색. 뒤쪽 가운데에서 나뉜다
  const coils = ([[1, P.copper], [2, P.iron]] as const).map(([side, color]) => {
    const m = mat(color, { metal: 0.5, rough: 0.35 });
    const at = (r: number, z: number) => { const [x, y] = conductorAt(sideAngle(0, side)); return V(x * r, y * r, z); };
    const paths = { commutator: [at(0, BACK), at(R - 0.08, BACK), at(R, BACK + 0.08), at(R, FRONT - 0.08), at(R - 0.08, FRONT), at(CR - 0.03, CZ - 0.32), at(CR - 0.03, CZ)], rings: [at(0, BACK), at(R - 0.08, BACK), at(R, BACK + 0.08), at(R, FRONT - 0.08), at(R - 0.08, FRONT), at(CR - 0.06, RING_Z[0] - 0.25), at(CR - 0.06, RING_Z[side - 1])] };
    const wires = Object.fromEntries(Object.entries(paths).map(([k, pts]) => {
      const w = kit.tube(pts, 0.05, m, false, 90);
      const b = new Beads(side === 1 ? pts : [...pts].reverse(), flowMat, { n: 9, r: 0.075 });
      // 화살촉: 도체 1에서 앞으로 나오는 쪽(plus)과 그 반대(minus)
      const way = side === 1 ? pts : [...pts].reverse();
      const plus = heads(way, flowMat, [0.5], 0.3), minus = heads([...way].reverse(), flowMat, [0.5], 0.3);
      spin.add(w, b, plus, minus);
      return [k, { w, b, plus, minus }];
    })) as unknown as Record<LoopParams['kind'], { w: THREE.Mesh; b: Beads; plus: THREE.Object3D; minus: THREE.Object3D }>;
    // 정류자편은 도체와 같은 쪽의 반 바퀴
    const mid = sideAngle(0, side);
    const seg = new THREE.Mesh(extrude(ringShape(CR - 0.1, CR, mid - Math.PI / 2 + 0.13, mid + Math.PI / 2 - 0.13), 0.55), mat(color, { metal: 0.6, rough: 0.3 }));
    seg.position.z = CZ;
    const ring = new THREE.Mesh(extrude(ringShape(CR - 0.1, CR), 0.2), mat(color, { metal: 0.6, rough: 0.3 }));
    ring.position.z = RING_Z[side - 1];
    spin.add(seg, ring);
    return { side, wires, seg, ring };
  });
  const shaft = kit.mesh(rod(0.07, 3.9), mat(P.steel, { metal: 0.7, rough: 0.3 }));
  shaft.position.z = 0.35;
  const core = veil(kit, rod(CR - 0.1, 0.9), P.muted, 0.35);
  core.position.z = CZ;
  spin.add(shaft, core);
  root.add(spin);

  // 브러시와 바깥 회로. 왼쪽 브러시에서 나와 저항을 지나 오른쪽 브러시로 돌아온다
  const black = mat(CARBON, { rough: 0.9 });
  const lead = mat(P.muted, { metal: 0.4, rough: 0.5 });
  const load = new THREE.Group();
  const outer = (['commutator', 'rings'] as const).map((kind) => {
    const g = new THREE.Group();
    const [zl, zr] = kind === 'rings' ? RING_Z : [CZ, CZ];
    g.add(box(0.26, 0.17, 0.17, black, [-CR - 0.14, 0, zl], 0.01), box(0.26, 0.17, 0.17, black, [CR + 0.14, 0, zr], 0.01));
    const pts = [V(-CR - 0.27, 0, zl), V(-1.15, 0, zl), V(-1.22, -0.08, zl), V(-1.22, LOAD_Y + 0.08, CZ), V(-1.15, LOAD_Y, CZ), V(1.15, LOAD_Y, CZ), V(1.22, LOAD_Y + 0.08, CZ), V(1.22, -0.08, zr), V(1.15, 0, zr), V(CR + 0.27, 0, zr)];
    const b = new Beads(pts, flowMat, { n: 20, r: 0.065 });
    g.add(kit.tube(pts, 0.03, lead, false, 160), b);
    const plus = heads(pts, flowMat, [0.23, 0.77], 0.3), minus = heads([...pts].reverse(), flowMat, [0.23, 0.77], 0.3);
    g.add(plus, minus);
    root.add(g);
    return { kind, g, b, plus, minus };
  });
  load.add(box(0.9, 0.24, 0.24, mat(P.muted, { rough: 0.6, opacity: 0.45 }), [0, LOAD_Y, CZ]));
  root.add(load);

  const ways = ([1, 2] as const).map((side) => ({ side, arrow: kit.arrow(P.c, 0.035, 0.2) }));
  const emfs = ([1, 2] as const).map((side) => ({ side, arrow: kit.arrow(P.accent, 0.045, 0.22) }));
  root.add(...ways.map((w) => w.arrow), ...emfs.map((w) => w.arrow));

  return {
    view: { az: 30, el: 22, dist: 8.9, target: [0.1, 0, 0.35] },
    object: root,
    labels: [
      { text: 'N', at: [-1.6, 1.05, -0.15], color: '--pole-n' },
      { text: 'S', at: [1.6, 1.05, -0.15], color: '--pole-s' },
      { text: '부하', at: [0, LOAD_Y - 0.3, CZ], show: (p) => p.show.load },
      { text: '+', at: [-CR - 0.3, 0.3, CZ], show: (p) => p.show.load && p.kind === 'commutator' },
      { text: '−', at: [CR + 0.3, 0.3, CZ], show: (p) => p.show.load && p.kind === 'commutator' },
    ],
    update(t, p) {
      const phi = (t / TURN) * TAU;
      spin.rotation.z = phi;
      for (const c of coils) {
        c.seg.visible = p.kind === 'commutator'; c.ring.visible = p.kind === 'rings';
        for (const k of ['commutator', 'rings'] as const) {
          const { w, b, plus, minus } = c.wires[k];
          const e = coilEmf(phi);
          plus.visible = p.kind === k && p.show.load && e > 0.03; minus.visible = p.kind === k && p.show.load && e < -0.03;
          w.visible = p.kind === k;
          b.visible = p.kind === k && p.show.load;
          // 구슬의 길은 도체 2의 끝 → 뒤 → 도체 1의 끝. 기전력이 +이면 이 쪽으로 간다
          if (b.visible) b.move(coilCharge(phi) * 0.22);
        }
      }
      for (const o of outer) { const e = brushEmf(phi, o.kind); o.plus.visible = e > 0.03; o.minus.visible = e < -0.03; o.g.visible = p.show.load && o.kind === p.kind; if (o.g.visible) o.b.move(loadCharge(phi, p.kind) * 0.125); }
      load.visible = p.show.load;
      for (const { side, arrow } of ways) {
        const th = sideAngle(phi, side);
        const [x, y] = conductorAt(th);
        const [vx, vy] = conductorWay(th);
        arrow.set3([x * R + vx * 0.07, y * R + vy * 0.07, -0.7], [vx, vy, 0], 0.8);
        arrow.visible = p.show.way;
      }
      for (const { side, arrow } of emfs) {
        const th = sideAngle(phi, side);
        const [x, y] = conductorAt(th);
        // 도체 바로 안쪽에 나란히 놓고, 가운데가 늘 같은 자리에 오게 한다
        const e = conductorEmf(th);
        arrow.set3([x * (R - 0.17), y * (R - 0.17), -0.5 - 0.6 * e], [0, 0, 1], 1.2 * e);
        arrow.visible = p.show.emf && Math.abs(e) > 0.03;
      }
    },
  };
};
export default loopScene;

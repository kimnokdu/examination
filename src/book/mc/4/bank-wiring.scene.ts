import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { CONNS, N, ends, kinds, type Conn } from './connection.math';

export interface BankParams {
  conn: Conn;
  /** 보이는 쪽의 결선. both 는 둘 다 */
  side: 'both' | 'primary' | 'secondary';
}

const X = [-2.1, 0, 2.1];
/** 모선의 높이와 앞뒤 자리(선 a, b, c, 중성선) */
const BUS_Z = [[1.05, 1.55, 2.05, 0.66], [0.95, 1.45, 1.95, 0.66]];
/** 2차 모선은 앞쪽 아래에 둔다. 위에 두면 처음 자리에서 세 선이 겹쳐 보인다 */
const BUS_Y = [[1.45, 1.85, 2.25, 1.1], [-0.95, -0.95, -0.95, 1.1]];
const TOP = 0.82;
const Z = 0.32;
const END = -3.05;

/** 단상 변압기 세 대와 3상 모선. 1차는 뒤(z<0)에서 왼쪽으로, 2차는 앞(z>0)에서 오른쪽으로 뺀다 */
export default function bankWiring(k: Kit): Scene3D<BankParams> {
  const { P } = k;
  const g = new THREE.Group();
  const tank = k.mat(P.paint, { rough: 0.6 });
  const porcelain = k.mat(P.alu, { rough: 0.35 });
  const colors = [k.mat(P.a, { glow: 0.3 }), k.mat(P.b, { glow: 0.3 }), k.mat(P.c, { glow: 0.3 }), k.mat(P.muted, { glow: 0.2 })];
  const knob = new THREE.SphereGeometry(0.085, 16, 10);

  const units = X.map((x) => {
    const u = new THREE.Group();
    u.add(box(1.3, 1.1, 0.95, tank, [x, -0.2, 0], 0.12));
    for (const dx of [-0.36, 0.36]) {
      for (const z of [-Z, Z]) {
        const bush = k.mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.45, 16), porcelain);
        bush.position.set(x + dx, 0.55, z);
        const cap = k.mesh(knob, k.mat(P.copper, { metal: 0.6, rough: 0.35 }));
        cap.position.set(x + dx, TOP, z);
        u.add(bush, cap);
      }
    }
    g.add(u);
    return u;
  });

  /** 결선과 쪽마다 한 묶음씩 만들어 두고 보이는 것만 켠다 */
  const wiring = CONNS.map(({ value }) => kinds(value).map((kind, s) => {
    const front = s === 1;
    const zs = front ? 1 : -1;
    const group = new THREE.Group();
    const pairs: [THREE.Vector3, THREE.Vector3][][] = [[], [], [], []];
    // 1차 선은 왼쪽에서 들어오고 2차 선은 오른쪽으로 나간다. 중성선은 붙는 단자 사이만 잇는다
    const far = [0, 1, 2, 3].map((node) => (front && node < N ? -END : -Infinity));
    const near = [0, 1, 2, 3].map((node) => (!front && node < N ? END : Infinity));
    X.forEach((x, i) => {
      const e = ends(kind, i);
      if (!e) return;
      e.forEach((node, side) => {
        const tx = x + (side === 0 ? -0.36 : 0.36);
        const bottom = V(tx, TOP, zs * Z);
        // 2차의 상 선은 위에서 앞으로 나온 뒤 아래 모선으로 내려온다
        const high = front && node < N ? 1.05 : BUS_Y[s][node];
        const up = V(tx, high, zs * Z);
        const over = V(tx, high, zs * BUS_Z[s][node]);
        const at = V(tx, BUS_Y[s][node], zs * BUS_Z[s][node]);
        pairs[node].push([bottom, up], [up, over]);
        if (high !== at.y) pairs[node].push([over, at]);
        far[node] = Math.max(far[node], tx);
        near[node] = Math.min(near[node], tx);
        const dot = k.mesh(knob, colors[node]);
        dot.position.copy(at);
        group.add(dot);
      });
    });
    pairs.forEach((list, node) => {
      if (!list.length) return;
      list.push([V(near[node], BUS_Y[s][node], zs * BUS_Z[s][node]), V(far[node], BUS_Y[s][node], zs * BUS_Z[s][node])]);
      group.add(struts(list, 0.04, colors[node]));
    });
    g.add(group);
    return group;
  }));

  const labels: Label<BankParams>[] = [];
  X.forEach((x, i) => labels.push({ text: (_t, p) => (p.conn === 'VV' && i === 2 ? '뗌' : `${i + 1}호`), at: [x, -0.3, 0.55] }));
  for (const [s, names] of [['A', 'B', 'C'], ['a', 'b', 'c']].entries()) {
    const zs = s ? 1 : -1;
    names.forEach((text, node) => labels.push({
      text, at: [(s ? -1 : 1) * (END - 0.22), BUS_Y[s][node], zs * BUS_Z[s][node]], color: `--ph-${'abc'[node]}`,
      show: (p) => p.side === 'both' || p.side === (s ? 'secondary' : 'primary'),
    }));
    labels.push({
      text: s ? 'n' : 'N', at: [X[2] + 0.75, BUS_Y[s][N], zs * BUS_Z[s][N]], color: '--muted',
      show: (p) => kinds(p.conn)[s] === 'Y' && (p.side === 'both' || p.side === (s ? 'secondary' : 'primary')),
    });
  }
  const terminal = (text: string, x: number, z: number, side: 'primary' | 'secondary') => labels.push({
    text, at: [x, TOP, z], off: [text === 'U' || text === 'u' ? -13 : 13, -4], show: (p) => p.side === side,
  });
  terminal('U', X[0] - 0.36, -Z, 'primary');
  terminal('V', X[0] + 0.36, -Z, 'primary');
  terminal('u', X[0] - 0.36, Z, 'secondary');
  terminal('v', X[0] + 0.36, Z, 'secondary');

  return {
    view: { az: 18, el: 34, dist: 14, target: [0, 0.45, 0.3] },
    object: g,
    labels,
    update(_t, p) {
      units[2].traverse((o) => { if (o instanceof THREE.Mesh) o.visible = p.conn !== 'VV'; });
      CONNS.forEach(({ value }, i) => {
        wiring[i][0].visible = p.conn === value && p.side !== 'secondary';
        wiring[i][1].visible = p.conn === value && p.side !== 'primary';
      });
    },
  };
}

import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { BUS_Y, BUS_Z, ENDS, TOP, WIRE, X, Z, wiring } from './bank.math';
import { CONNS, N, kinds, type Conn } from './connection.math';

export interface BankParams {
  conn: Conn;
  /** 보이는 쪽의 결선. both 는 둘 다 */
  side: 'both' | 'primary' | 'secondary';
}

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
  const groups = CONNS.map(({ value }) => ([0, 1] as const).map((s) => {
    const group = new THREE.Group();
    const { segs, dots } = wiring(value, s);
    colors.forEach((m, node) => {
      const list = segs.filter((w) => w.node === node).map((w) => [V(...w.a), V(...w.b)] as const);
      if (list.length) group.add(struts(list, WIRE, m));
    });
    for (const d of dots) {
      const dot = k.mesh(knob, colors[d.node]);
      dot.position.set(...d.at);
      group.add(dot);
    }
    g.add(group);
    return group;
  }));

  const labels: Label<BankParams>[] = [];
  X.forEach((x, i) => labels.push({ text: (_t, p) => (p.conn === 'VV' && i === 2 ? '뗌' : `${i + 1}호`), at: [x, -0.3, 0.55] }));
  for (const [s, names] of [['A', 'B', 'C'], ['a', 'b', 'c']].entries()) {
    const zs = s ? 1 : -1;
    // 바깥의 두 선부터 넣는다. 겹친 이름표를 위아래로 밀 때 가운데 선의 이름이 가운데에 남는다
    [0, 2, 1].forEach((node) => labels.push({
      text: names[node], at: [ENDS[s][node] + (s ? 0.22 : -0.22), BUS_Y[s][node], zs * BUS_Z[s][node]], color: `--ph-${'abc'[node]}`,
      show: (p) => p.side === 'both' || p.side === (s ? 'secondary' : 'primary'),
    }));
    labels.push({
      text: s ? 'n' : 'N', at: [X[2] + 0.75, BUS_Y[s][N], zs * BUS_Z[s][N]], color: '--muted',
      show: (p) => kinds(p.conn)[s] === 'Y' && (p.side === 'both' || p.side === (s ? 'secondary' : 'primary')),
    });
  }
  /** 단자 이름. 끝 단자 V·v 는 세 대에 모두, 처음 단자 U·u 는 1호에만 단다 */
  const terminal = (text: string, x: number, z: number, side: 'primary' | 'secondary', unit: number, off: [number, number]) => labels.push({
    text, at: [x, TOP, z], off, show: (p) => (p.side === 'both' || p.side === side) && !(p.conn === 'VV' && unit === 2),
  });
  terminal('U', X[0] - 0.36, -Z, 'primary', 0, [-13, -4]);
  terminal('u', X[0] - 0.36, Z, 'secondary', 0, [-13, 6]);
  X.forEach((x, i) => {
    terminal('V', x + 0.36, -Z, 'primary', i, [13, -6]);
    terminal('v', x + 0.36, Z, 'secondary', i, [13, 8]);
  });

  return {
    view: { az: 18, el: 34, dist: 16.8, target: [0.2, 0.15, 0.3] },
    object: g,
    labels,
    update(_t, p) {
      units[2].traverse((o) => { if (o instanceof THREE.Mesh) o.visible = p.conn !== 'VV'; });
      CONNS.forEach(({ value }, i) => {
        groups[i][0].visible = p.conn === value && p.side !== 'secondary';
        groups[i][1].visible = p.conn === value && p.side !== 'primary';
      });
    },
  };
}

import { THREE, V, type Kit } from '../../../stage/kit';
import { tower, sagging } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { span } from './span.math';

export default function overhead(k: Kit): Scene3D<{ mode: number }> {
  const g = new THREE.Group(),
    { P } = k;
  const end = 2.1,
    arm = 1.05,
    h = 3.2;
  const wires = [
    [-arm, 2.7, P.a],
    [arm, 2.1, P.b],
    [-arm, 1.5, P.c],
  ] as const;
  for (const z of [-end, end]) {
    const pole = tower(
      { h, base: 0.74, top: 0.16, arms: wires.map(([, y]) => [y, arm]) },
      k.mat(P.steel),
      0.018,
    );
    pole.position.set(0, -1.6, z);
    g.add(pole);
    for (const [x, y] of wires) {
      const p = V(x, y - 1.6, z);
      g.add(k.tube([p, p.clone().add(V(0, -0.42, 0))], 0.068, k.mat(P.force)));
    }
  }
  function line(x: number, y: number, color: string, T: number) {
    const wire = k.tube(
      sagging(V(x, y, -end), V(x, y, end), span(200, T).D * 0.08),
      0.031,
      k.mat(color),
    );
    g.add(wire);
    return wire;
  }
  for (const [x, y, c] of wires) line(x, y - 2.02, c, 15000);
  const earth = line(0, 1.6, P.accent, 24000);
  return {
    object: g,
    view: { az: 56, el: 16, dist: 12 },
    labels: [
      {
        text: '가공지선',
        at: [0, 1.4, 0],
        off: [0, -16],
        color: '--accent',
        show: (p) => !p.mode,
      },
      { text: '철탑', at: [0, -1.2, -end], off: [-26, 14] },
      { text: '애자', at: [arm, 0.29, -end], off: [20, 0], color: '--force' },
      ...wires.map(([x, y], i) => ({
        text: 'abc'[i] + '상',
        at: [x, y - 2.34, 0] as [number, number, number],
        off: [0, 14] as [number, number],
        color: '--ph-' + 'abc'[i],
      })),
    ],
    update(_, p) {
      earth.visible = !p.mode;
    },
  };
}

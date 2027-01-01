import { THREE, type Kit } from '../../../stage/kit';
import { turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { layers, layerTop, radius } from './cable.math';
export default function core(k: Kit): Scene3D<{ mode: number }> {
  const { P } = k,
    g = new THREE.Group();
  const colors = [P.copper, P.accent, P.b, P.force, P.alu, P.a];
  const shells = radius.map((r, i) => {
    const a = radius[i - 1] ?? 0;
    const shell = turned(
      [
        [a, 0],
        [r, 0],
        [r, 1],
        [a, 1],
        [a, 0],
      ],
      k.mat(colors[i]),
    );
    shell.position.y = -1.8;
    g.add(shell);
    return shell;
  });
  return {
    object: g,
    view: { az: 0, el: 26, dist: 10 },
    labels: layers.map((text, i) => ({
      text,
      at: [(i % 2 ? 1 : -1) * radius[i], layerTop(i, 0) - 0.26, 0],
      off: [i % 2 ? 46 : -46, 0],
      color: [
        '--m-copper',
        '--accent',
        '--ph-b',
        '--force',
        '--muted',
        '--ph-a',
      ][i],
      show: (p) => p.mode === 0,
    })),
    update(_, p) {
      shells.forEach((s, i) => {
        s.scale.y = 1.8 + layerTop(i, p.mode);
      });
    },
  };
}

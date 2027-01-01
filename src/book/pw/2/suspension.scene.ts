import { THREE, V, type Kit } from '../../../stage/kit';
import { turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { center } from './disc.math';
export default function suspension(k: Kit): Scene3D<{ mode: number }> {
  const g = new THREE.Group(),
    { P } = k;
  const metal = k.mat(P.steel),
    ceramic = k.mat(P.b);
  const horns = new THREE.Group(),
    rings = new THREE.Group();
  g.add(horns, rings);
  for (let i = 0; i < 3; i++) {
    const unit = new THREE.Group();
    unit.position.y = center(i);
    unit.add(
      turned(
        [
          [0.11, -0.21],
          [0.32, -0.21],
          [0.35, -0.09],
          [0.69, -0.22],
          [0.72, -0.12],
          [0.29, 0.11],
          [0.22, 0.23],
          [0.11, 0.23],
        ],
        ceramic,
      ),
      k.tube([V(0, 0.15, 0), V(0, 0.4, 0)], 0.18, metal),
      k.tube([V(0, -0.4, 0), V(0, -0.08, 0)], 0.09, k.mat(P.iron)),
    );
    g.add(unit);
  }
  for (const s of [-1, 1]) {
    const y = s * 1.2;
    g.add(
      k.tube(
        [V(-1.55, y, 0), V(1.55, y, 0)],
        0.085,
        k.mat(s > 0 ? P.steel : P.a),
      ),
    );
    const brass = k.mat(P.force);
    horns.add(
      k.tube([V(0.8, y, 0), V(1.1, y, 0), V(1.2, s * 0.49, 0)], 0.047, brass),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.045, 12, 64),
      brass,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    rings.add(ring);
  }
  return {
    object: g,
    view: { az: 24, el: 18, dist: 9 },
    labels: [
      { text: '갓', at: [-0.7, 0, 0], color: '--ph-b', off: [-15, 0] },
      { text: '캡', at: [0, 1.04, 0], off: [-24, 14] },
      { text: '핀', at: [0, -0.32, 0], off: [22, 0] },
      { text: '전선', at: [0, -1.2, 0], off: [0, 24], color: '--ph-a' },
      {
        text: '소호각',
        at: [1.2, 0.49, 0],
        off: [0, 18],
        show: (p) => p.mode === 1,
        color: '--force',
      },
      {
        text: '소호환',
        at: [0, 1.2, 1],
        off: [24, -13],
        show: (p) => p.mode === 2,
        color: '--force',
      },
    ],
    update(_, p) {
      horns.visible = p.mode === 1;
      rings.visible = p.mode === 2;
    },
  };
}

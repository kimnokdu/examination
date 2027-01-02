import { THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { winding } from './wind.math';
export default function coils(k: Kit): Scene3D<{ reverse: boolean }> {
  const object = new THREE.Group();
  function coil(x: number, rev: boolean) {
    const group = new THREE.Group();
    const points = winding(x, rev).map((p) => V(...p));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14), k.mat(k.P.text));
    dot.position.copy(points[rev ? 160 : 0]);
    group.add(dot, k.tube(points, 0.064, k.mat(x < 0 ? k.P.a : k.P.c), false, 200));
    object.add(group);
    return group;
  }
  coil(-1, false);
  const same = coil(1, false),
    other = coil(1, true);
  return {
    object,
    view: { az: 24, el: 32, dist: 10 },
    labels: [],
    update(_, p) {
      same.visible = !p.reverse;
      other.visible = p.reverse;
    },
  };
}

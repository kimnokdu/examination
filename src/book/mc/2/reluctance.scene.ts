import { rod, THREE } from '../../../stage/kit';
import type { SceneFactory } from '../../../stage/types';
import { statorCoils, statorCore } from './sync-machine.parts';
import { reluctance } from './reluctance.math';

const scene: SceneFactory<{ degrees: number }> = k => {
  const object = new THREE.Group();
  const s = { poles: 2, q: 1, rIn: 1, rOut: 1.55, L: 1.2 };
  const rotor = k.mesh(rod(0.93, s.L, 80), k.laminated(k.P.iron));
  rotor.scale.y = 0.53;
  const field = k.arrow(k.P.c, 0.04, 0.22);
  object.add(statorCore(k, s), statorCoils(k, s, k.P, 0.07, false).group, rotor, field,
    k.mesh(rod(0.13, 1.5), k.mat(k.P.steel)));
  return {
    object, view: { az: 16, el: 12, dist: 9 },
    update(t, p) {
      const a = reluctance(t, p.degrees);
      rotor.rotation.z = a.rotor;
      field.set3([0, 0, 0.85], [Math.cos(a.field), Math.sin(a.field), 0], 1.46);
    },
  };
};
export default scene;

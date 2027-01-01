import { rod, THREE } from '../../../stage/kit';
import type { SceneFactory } from '../../../stage/types';
import { roundRotor, statorCoils, statorCore } from './sync-machine.parts';
import { tracking } from './motor-angle.math';

const scene: SceneFactory<{ degrees: number }> = (k) => {
  const object = new THREE.Group();
  const s = { poles: 2, q: 1, rIn: 1, rOut: 1.55, L: 1.2 };
  const rotor = roundRotor(k, { r: 0.91, L: s.L });
  const field = k.arrow(k.P.accent, 0.04, 0.22);
  const shaft = k.mesh(rod(0.14, 1.48, 40), k.mat(k.P.steel));
  object.add(statorCore(k, s), statorCoils(k, s, k.P, 0.07, false).group, rotor, shaft, field);
  return {
    object, view: { az: 16, el: 12, dist: 9 },
    update(t, p) {
      const a = tracking(t, p.degrees);
      rotor.rotation.z = a.rotor;
      field.set3([0, 0, 0.84], [Math.cos(a.field), Math.sin(a.field), 0], 1.48);
    },
  };
};
export default scene;

import { THREE, V } from '../../../stage/kit';
import { charge } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { nowOf, shown, SPEED, spiral } from './force.math';

export interface SpiralParams { angle: number; sign: 1 | -1 }
const N = 260;

const spiralScene: SceneFactory<SpiralParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  for (const [y, z] of [[1.2, -0.6], [1.2, 0.6], [-1.2, -0.6], [-1.2, 0.6]]) root.add(kit.arrow(P.b, 0.018, 0.15).set3([-3.1, y, z], [1, 0, 0], 6.2));
  const dots = (r: number, m: THREE.Material) => { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), m, N); o.frustumCulled = false; root.add(o); return o; };
  const all = dots(0.016, mat(P.muted, { rough: 0.8 }));
  const done = dots(0.034, mat(P.accent, { rough: 0.5, glow: 0.3 }));
  const [plus, minus] = [charge(kit, 1, 0.16), charge(kit, -1, 0.16)];
  const v = kit.arrow(P.c, 0.04, 0.2);
  const f = kit.arrow(P.force, 0.045, 0.2);
  const [tagV, tagF] = [new THREE.Object3D(), new THREE.Object3D()];
  root.add(plus, minus, v, f, tagV, tagF);
  const m = new THREE.Matrix4();
  return {
    view: { az: 28, el: 20, dist: 9 },
    object: root,
    labels: [
      { text: '자계 B', at: [1.4, 1.2, 0.6], color: '--ph-b', off: [0, -16] },
      { text: '속도 v', at: tagV, color: '--ph-c' },
      { text: '힘 F', at: tagF, color: '--force', show: (p) => p.angle > 5 },
    ],
    update(time, p) {
      const t = nowOf(time, p.angle);
      const [from, span] = shown(p.angle);
      for (let i = 0; i < N; i++) {
        const at = from + (i / (N - 1)) * span;
        const q = spiral(at, p.angle, p.sign).at;
        all.setMatrixAt(i, m.makeTranslation(...q));
        const now = spiral(Math.min(at, t), p.angle, p.sign).at;
        done.setMatrixAt(i, m.makeTranslation(...now));
      }
      all.instanceMatrix.needsUpdate = done.instanceMatrix.needsUpdate = true;
      const s = spiral(t, p.angle, p.sign);
      const at = V(...s.at);
      plus.visible = p.sign > 0;
      minus.visible = p.sign < 0;
      plus.position.copy(at);
      minus.position.copy(at);
      const [dv, df] = [V(...s.v).multiplyScalar(1 / SPEED), V(...s.force).multiplyScalar(0.72 / SPEED)];
      v.set3(at, dv, dv.length());
      f.set3(at, df.lengthSq() > 1e-9 ? df : V(0, 1, 0), df.length());
      f.visible = df.length() > 0.02;
      tagV.position.copy(at).addScaledVector(dv, 1.45);
      tagF.position.copy(at).addScaledVector(df, 0.55).addScaledVector(dv, -0.42);
    },
  };
};
export default spiralScene;

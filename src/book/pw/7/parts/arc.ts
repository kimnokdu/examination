import { THREE, V, type Kit } from '../../../../stage/kit';
import { ARC } from '../switching.math';

/** 두 점 사이에 꺾이며 떨리는 아크. 시각 t 로만 모양이 정해진다 */
export function makeArc(k: Kit, r = 0.03, n = 9) {
  const mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), k.mat(ARC, { glow: 0.45, rough: 0.4, metal: 0 }), n);
  mesh.frustumCulled = false;
  const up = V(0, 1, 0);
  const q = new THREE.Quaternion();
  const m = new THREE.Matrix4();
  return {
    mesh,
    /** a 에서 b 까지. amp 는 옆으로 벌어지는 정도, seed 는 여러 가닥을 가르는 수 */
    set(a: THREE.Vector3, b: THREE.Vector3, t: number, amp = 0.07, seed = 0, thick = 1) {
      const dir = b.clone().sub(a);
      const side = Math.abs(dir.x) > Math.abs(dir.y) ? V(0, 1, 0) : V(1, 0, 0);
      const side2 = dir.clone().cross(side).normalize();
      const pt = (i: number) => {
        const u = i / n;
        const w = Math.sin(Math.PI * u) * amp;
        return a.clone().addScaledVector(dir, u)
          .addScaledVector(side, w * Math.sin(i * 2.3 + t * 17 + seed * 1.7))
          .addScaledVector(side2, w * Math.cos(i * 3.1 + t * 23 + seed * 2.9));
      };
      let p = pt(0);
      for (let i = 0; i < n; i++) {
        const next = pt(i + 1);
        const d = next.clone().sub(p);
        const len = d.length() || 1e-6;
        m.compose(p.clone().add(next).multiplyScalar(0.5), q.setFromUnitVectors(up, d.divideScalar(len)), V(r * thick, len * 1.05, r * thick));
        mesh.setMatrixAt(i, m);
        p = next;
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

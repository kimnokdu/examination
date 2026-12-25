import { THREE, V, type Kit } from '../../../stage/kit';
import { grid, veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { A, bVec, cross, dot, type Vec } from './vec-product.math';

export interface ProductParams { theta: number; b: number; show: 'dot' | 'cross'; order: 'ab' | 'ba' }
/** 수학의 (x, y, z) 를 화면의 (오른쪽, 위, 앞) 으로. z 를 위로 세운다. 오른손 좌표계 그대로다 */
export const onStage = ([x, y, z]: Vec) => V(y, z, x);
/** 1 을 S 로 그린다. 외적(넓이)은 AREA 배로 줄여 그린다 */
const [S, AREA] = [1.25, 0.6];

export default function vecProduct(k: Kit): Scene3D<ProductParams> {
  const { P } = k;
  const root = new THREE.Group();
  root.add(grid(k, 7, 14, -0.02));
  const a = k.arrow(P.accent, 0.045, 0.24);
  const b = k.arrow(P.b, 0.045, 0.24);
  const c = k.arrow(P.c, 0.06, 0.28);
  const shadow = k.arrow(P.a, 0.085, 0.24);
  const drop = k.arrow(P.muted, 0.012, 0.001);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const area = veil(k, geo, P.c, 0.28);
  area.frustumCulled = false;
  const [tagA, tagB, tagC, tagD] = [0, 1, 2, 3].map(() => new THREE.Object3D());
  root.add(a, b, c, shadow, drop, area, tagA, tagB, tagC, tagD);
  const zero = V(0, 0, 0);

  return {
    view: { az: 38, el: 28, dist: 11.5, target: [0.2, 0.4, 0.4] },
    object: root,
    labels: [
      { text: 'A', at: tagA, color: '--accent' },
      { text: 'B', at: tagB, color: '--ph-b' },
      { text: (_, p) => (p.order === 'ab' ? 'A×B' : 'B×A'), at: tagC, color: '--ph-c', show: (p) => p.show === 'cross' && Math.abs(Math.sin((p.theta * Math.PI) / 180)) > 0.05 },
      { text: 'B의 그림자', at: tagD, color: '--ph-a', off: [0, 22], show: (p) => p.show === 'dot' && Math.abs(Math.cos((p.theta * Math.PI) / 180)) > 0.05 },
    ],
    update(_, p) {
      const bm = bVec(p.b, p.theta);
      const [va, vb] = [onStage(A).multiplyScalar(S), onStage(bm).multiplyScalar(S)];
      a.set3(zero, va, va.length());
      b.set3(zero, vb, vb.length());
      tagA.position.copy(va).multiplyScalar(1.12);
      tagB.position.copy(vb).addScaledVector(vb.clone().normalize(), 0.3);
      const product = p.order === 'ab' ? cross(A, bm) : cross(bm, A);
      const vc = onStage(product).multiplyScalar(S * AREA);
      const isCross = p.show === 'cross';
      const long = vc.length();
      c.set3(zero, long > 0 ? vc : V(0, 1, 0), long);
      c.visible = isCross && long > 0.02;
      tagC.position.set(0, vc.y + Math.sign(vc.y) * 0.3, 0);
      area.visible = isCross;
      const pos = geo.attributes.position;
      [zero, va, va.clone().add(vb), vb].forEach((v, i) => pos.setXYZ(i, v.x, v.y + 0.005, v.z));
      pos.needsUpdate = true;
      geo.computeVertexNormals();
      // 그림자: B 의 끝에서 A 가 놓인 직선에 수직으로 내린 자리
      const along = va.clone().normalize();
      const len = (dot(A, bm) / Math.hypot(...A)) * S;
      shadow.set3(zero, along, len);
      shadow.visible = !isCross && Math.abs(len) > 0.02;
      const foot = along.clone().multiplyScalar(len);
      const gap = foot.clone().sub(vb);
      drop.set3(vb, gap.lengthSq() > 1e-8 ? gap : V(0, 1, 0), gap.length());
      drop.visible = !isCross && gap.length() > 0.03;
      tagD.position.copy(foot).multiplyScalar(0.5);
    },
  };
}

import { THREE, V } from '../../../stage/kit';
import { ring } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { count, electron, HALF, radius, SHARE, times, volumes, WIDE } from './wire-drift.math';

export interface DriftParams {
  /** 가는 곳의 지름 ÷ 넓은 곳의 지름 */
  k: number;
  /** 두 단면에 고리를 씌운다 */
  gates: boolean;
}
/** 넓은 곳의 화살표 길이. 가는 곳은 전류밀도의 배수만큼 길다 */
const L = 0.5;
const AT = [-2.15, 0, 2.15];

const drift: SceneFactory<DriftParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const skin = mat(P.copper, { metal: 0.2, rough: 0.5, opacity: 0.22, side: THREE.DoubleSide });
  const wire = new THREE.Mesh(new THREE.BufferGeometry(), skin);
  root.add(wire);

  const balls = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), mat(P.south, { rough: 0.4, glow: 0.25 }), Math.ceil((2 * HALF * Math.PI * WIDE ** 2) / SHARE) + 20);
  balls.frustumCulled = false;
  root.add(balls);

  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });
  for (const x of [-HALF - 0.75, HALF + 0.08]) { const a = kit.arrow(P.accent, 0.08, 0.3); a.set3([x, 0, 0], [1, 0, 0], 0.65); root.add(a); }
  const js = AT.map(() => { const a = kit.arrow(P.accent, 0.05, 0.2); root.add(a); return a; });
  const vs = AT.map(() => { const a = kit.arrow(P.c, 0.05, 0.2); root.add(a); return a; });
  const gates = [-2.15, 0].map(() => { const r = ring(1, flow, 0.02); r.rotation.y = Math.PI / 2; root.add(r); return r; });

  let table: number[] = [];
  let made = -1;
  const m = new THREE.Matrix4();
  return {
    view: { az: 16, el: 16, dist: 13 },
    object: root,
    labels: [
      { text: '전류 I', at: [-HALF - 0.45, 0, 0], color: '--flow', off: [0, -20] },
      { text: '전류밀도 J', at: [0, 1, 0], color: '--flow', off: [0, -16] },
      { text: '전자의 속도', at: [0, -1, 0], color: '--ph-c', off: [0, 18] },
      { text: '구리 도선', at: [HALF, -WIDE, 0], off: [-4, 40] },
    ],
    update(t, p) {
      if (made !== p.k) {
        made = p.k;
        table = volumes(p.k);
        wire.geometry.dispose();
        const profile = Array.from({ length: 121 }, (_, i) => { const x = -HALF + (i / 120) * 2 * HALF; return new THREE.Vector2(radius(x, p.k), x); });
        wire.geometry = new THREE.LatheGeometry(profile, 40).rotateZ(-Math.PI / 2);
      }
      const n = count(table);
      balls.count = n;
      for (let i = 0; i < n; i++) { const [x, y, z] = electron(table, p.k, i, t); balls.setMatrixAt(i, m.makeTranslation(x, y, z)); }
      balls.instanceMatrix.needsUpdate = true;
      AT.forEach((x, i) => {
        const len = L * times(i === 1 ? p.k : 1);
        js[i].set3(V(x - len / 2, 1, 0), [1, 0, 0], len);
        vs[i].set3(V(x + len / 2, -1, 0), [-1, 0, 0], len);
      });
      gates.forEach((g, i) => { g.visible = p.gates; g.position.x = [-2.15, 0][i]; g.scale.setScalar(radius(g.position.x, p.k) + 0.07); });
    },
  };
};
export default drift;

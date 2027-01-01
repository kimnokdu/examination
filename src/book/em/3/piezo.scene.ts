import { THREE, V } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { FULL, change, shape, surface, type Act } from './piezo.math';

export interface PiezoParams { act: Act; v: number }

/** 결정의 반 너비, 반 높이, 반 깊이 */
const [X, Y, Z] = [1.25, 0.9, 0.8];

/** 위로 자발분극을 가진 결정과 위아래 전극. 힘이나 온도가 분극을 바꾸면 전극에 전하가 남는다 */
const piezoScene: SceneFactory<PiezoParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const body = box(2 * X, 2 * Y, 2 * Z, mat(P.accent, { opacity: 0.16, rough: 0.9 }));
  root.add(body);
  const metal = mat(P.alu, { metal: 0.4, rough: 0.5, opacity: 0.75 });
  const top = box(2 * X, 0.1, 2 * Z, metal);
  const bottom = box(2 * X, 0.1, 2 * Z, metal);
  root.add(top, bottom);
  // 속의 분극: 같은 방향의 화살표
  const dips: [number, number, THREE.Object3D & { set3: ReturnType<typeof kit.arrow>['set3'] }][] = [];
  for (const x of [-0.75, 0, 0.75]) for (const z of [-0.38, 0.38]) {
    const a = kit.arrow(P.text, 0.04, 0.2);
    root.add(a);
    dips.push([x, z, a]);
  }
  const many = (color: string) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.095, 12, 10), mat(color, { rough: 0.4, metal: 0, glow: 0.2 }), FULL);
    m.frustumCulled = false;
    root.add(m);
    return m;
  };
  const up = [many(P.north), many(P.south)];
  const down = [many(P.north), many(P.south)];
  // 힘 화살표 둘: 위아래 또는 좌우
  const forces = [kit.arrow(P.force, 0.08, 0.28), kit.arrow(P.force, 0.08, 0.28)];
  root.add(...forces);
  // 데우고 식히는 판: 결정의 아래에 떨어뜨려 눕힌다
  const heater = box(2 * X, 0.12, 2 * Z, mat(P.copper, { metal: 0.4, rough: 0.5 }), [0, -Y - 0.75, 0]);
  root.add(heater);
  const at = { top: new THREE.Object3D(), bottom: new THREE.Object3D(), f: new THREE.Object3D() };
  root.add(...Object.values(at));
  const m4 = new THREE.Matrix4();

  return {
    view: { az: 24, el: 20, dist: 11.5 },
    object: root,
    labels: [
      { text: '+전하', at: at.top, color: '--pole-n', show: (p) => surface(p.act, p.v).sign > 0 },
      { text: '−전하', at: at.top, color: '--pole-s', show: (p) => surface(p.act, p.v).sign < 0 },
      { text: '−전하', at: at.bottom, color: '--pole-s', show: (p) => surface(p.act, p.v).sign > 0 },
      { text: '+전하', at: at.bottom, color: '--pole-n', show: (p) => surface(p.act, p.v).sign < 0 },
      { text: '분극 P', at: [X, 0.6, Z], off: [32, 0], facing: [1, 0, 1] },
      { text: '누르는 힘', at: at.f, color: '--force', show: (p) => p.act !== 'heat' && p.v > 0 },
      { text: '당기는 힘', at: at.f, color: '--force', show: (p) => p.act !== 'heat' && p.v < 0 },
      { text: '가열', at: [X, -Y - 0.75, Z], off: [20, 14], show: (p) => p.act === 'heat' && p.v > 0 },
      { text: '냉각', at: [X, -Y - 0.75, Z], off: [20, 14], show: (p) => p.act === 'heat' && p.v < 0 },
    ],
    update(_, p) {
      const [sx, sy] = shape(p.act, p.v);
      body.scale.set(sx, sy, 1);
      const [w, h] = [X * sx, Y * sy];
      top.position.y = h + 0.05;
      bottom.position.y = -h - 0.05;
      top.scale.x = sx;
      bottom.scale.x = sx;
      const len = 0.95 * (1 + 0.45 * change(p.act, p.v));
      for (const [x, z, a] of dips) a.set3([x * sx, -len / 2, z], [0, 1, 0], len);
      const s = surface(p.act, p.v);
      const put = (pair: THREE.InstancedMesh[], sign: number, y: number) => {
        pair.forEach((m, k) => {
          const n = sign === (k === 0 ? 1 : -1) ? s.count : 0;
          m.count = n;
          for (let i = 0; i < n; i++) {
            const j = (i * 5) % FULL;
            m.setMatrixAt(i, m4.makeTranslation((((j % 4) + 0.5) / 4 - 0.5) * 2 * w, y, ((Math.floor(j / 4) + 0.5) / 3 - 0.5) * 2 * Z));
          }
          m.instanceMatrix.needsUpdate = true;
        });
      };
      put(up, s.sign, h + 0.2);
      put(down, -s.sign, -h - 0.2);
      at.top.position.set(-w - 0.15, h + 0.35, Z);
      at.bottom.position.set(-w - 0.15, -h - 0.35, Z);
      const f = p.act === 'heat' ? 0 : Math.abs(p.v) * 0.95;
      const push = p.v > 0;
      forces.forEach((a, i) => {
        const side = i === 0 ? 1 : -1;
        const dir = p.act === 'side' ? V(side, 0, 0) : V(0, side, 0);
        const face = (p.act === 'side' ? w : h + 0.3) + 0.04;
        const from = dir.clone().multiplyScalar(push ? face + f : face);
        a.set3(from, push ? dir.clone().negate() : dir, f);
        a.visible = f > 0;
      });
      const reach = (p.act === 'side' ? w : h + 0.3) + f + 0.1;
      if (p.act === 'side') at.f.position.set(-reach + 0.35, -0.5, 0);
      else at.f.position.set(0.65, reach - 0.45, 0);
      heater.visible = p.act === 'heat' && p.v !== 0;
    },
  };
};
export default piezoScene;

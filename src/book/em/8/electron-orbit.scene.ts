import { THREE, V } from '../../../stage/kit';
import { charge } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { orbit, TURNS } from './charged.math';

export interface OrbitParams { who: 'e' | 'p' | 'both'; v: number; deg: number }
export const PERIOD = 8;
const N = 180;
/** 화살표 길이: 빠르기와 힘의 값에 곱한다. 속도와 힘은 단위가 달라 저마다의 눈금이다 */
const [LV, LF] = [0.85, 0.7];

const scene: SceneFactory<OrbitParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  for (const [x, y] of [[-1.9, 1.9], [1.9, 1.9], [-1.9, -1.9], [1.9, -1.9]]) root.add(kit.arrow(P.b, 0.03, 0.3).set3([x, y, -1.3], [0, 0, 1], 2.6));
  // 들어오는 길: 원점에서 +x 로 떠난다
  const start = kit.mesh(new THREE.SphereGeometry(0.07, 16, 12), mat(P.text, { rough: 0.5 }));
  root.add(start);

  const dots = (r: number, m: THREE.Material) => { const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), m, N); o.frustumCulled = false; root.add(o); return o; };
  const make = (q: 1 | -1) => {
    const body = charge(kit, q, 0.15);
    const path = dots(0.022, mat(q < 0 ? P.south : P.north, { rough: 0.6, glow: 0.25 }));
    const vel = kit.arrow(P.c, 0.04, 0.24);
    const force = kit.arrow(P.force, 0.045, 0.24);
    const tag = { v: new THREE.Object3D(), f: new THREE.Object3D() };
    root.add(body, vel, force, tag.v, tag.f);
    return { q, body, path, vel, force, tag };
  };
  const [e, p] = [make(-1), make(1)];
  // 빠르기 1 배인 전자를 옅게 함께 돌린다
  const ghostPath = dots(0.014, mat(P.muted, { rough: 0.8, opacity: 0.75 }));
  const ghost = kit.mesh(new THREE.SphereGeometry(0.11, 16, 12), mat(P.muted, { rough: 0.6 }));
  root.add(ghost);
  const m = new THREE.Matrix4();
  const trail = (o: THREE.InstancedMesh, q: 1 | -1, v: number, deg: number) => {
    const turns = deg === 90 ? 1 : TURNS;
    for (let i = 0; i < N; i++) o.setMatrixAt(i, m.makeTranslation(...orbit((i / N) * turns * 2 * Math.PI, q, v, deg).at));
    o.instanceMatrix.needsUpdate = true;
  };

  return {
    view: { az: 32, el: 22, dist: 11.5 },
    object: root,
    labels: [
      { text: '자계 B', at: [-1.9, 1.9, 1.45], color: '--ph-b', off: [0, -14] },
      { text: '전자', at: e.body, off: [-32, -10], show: (x) => x.who !== 'p' },
      { text: '+전하', at: p.body, off: [-34, 12], show: (x) => x.who !== 'e' },
    ],
    update(t, x) {
      const tau = ((t % PERIOD) / PERIOD) * TURNS * 2 * Math.PI;
      for (const one of [e, p]) {
        const on = x.who === 'both' || (x.who === 'e') === (one.q < 0);
        one.body.visible = one.path.visible = on;
        const s = orbit(tau, one.q, x.v, x.deg);
        const at = V(...s.at);
        one.body.position.copy(at);
        trail(one.path, one.q, x.v, x.deg);
        const [dv, df] = [V(...s.vel), V(...s.force)];
        one.vel.set3(at, dv, dv.length() * LV);
        one.force.set3(at, df, df.length() * LF);
        if (!on) one.vel.visible = one.force.visible = false;
      }
      const cmp = x.who !== 'both' && x.v !== 1;
      ghost.visible = ghostPath.visible = cmp;
      const q = x.who === 'p' ? 1 : -1;
      ghost.position.set(...orbit(tau, q, 1, x.deg).at);
      trail(ghostPath, q, 1, x.deg);
      start.position.set(...orbit(0, -1, x.v, x.deg).at);
    },
  };
};
export default scene;

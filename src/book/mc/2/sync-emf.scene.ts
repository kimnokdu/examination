import { arcPoints, rod, THREE, V } from '../../../stage/kit';
import type { Label, SceneFactory } from '../../../stage/types';
import { phaseEmf, TAU, type PhaseName } from './sync-machine.math';
import { BELTS, endMark, salientRotor, slipRings, slotAngle, statorCoils, statorCore } from './sync-machine.parts';

export interface SyncEmfParams {
  /** 보이는 상 */
  phases: 'a' | 'abc';
  /** 회전속도와 계자전류(정격이 1) */
  speed: 0.5 | 1;
  field: 0.5 | 1;
  /** 정격 속도에서 한 바퀴 도는 시간(초) */
  turn: number;
}
const S = { poles: 2, q: 1, rIn: 1, rOut: 1.62, L: 1.3 };
const FACE = S.L / 2;

/** 2극 회전계자형 동기발전기. 앞에서 보아 반시계로 돈다 */
const syncEmfScene: SceneFactory<SyncEmfParams> = (k) => {
  const { P } = k;
  const g = new THREE.Group();
  const color: Record<PhaseName, string> = { a: P.a, b: P.b, c: P.c };
  const core = statorCore(k, S);
  const { group, coils, radius } = statorCoils(k, S, color, 0.075, false);
  g.add(core, group);
  const ends = BELTS.map(([ph, dir], i) => {
    const m = endMark(k, 0.105, color[ph]);
    const a = slotAngle(S, i);
    m.group.position.set(radius * Math.cos(a), radius * Math.sin(a), FACE + 0.15);
    g.add(m.group);
    return { ph, dir, m, a };
  });

  const spin = new THREE.Group();
  spin.add(salientRotor(k, { poles: 2, r: 0.93, hub: 0.34, L: S.L }));
  spin.add(k.mesh(rod(0.18, S.L + 1.9, 40), k.mat(P.steel, { metal: 0.8, rough: 0.3 })));
  const { rings, brushes } = slipRings(k, -(FACE + 0.62));
  spin.add(rings);
  g.add(brushes);

  // 자속: N극에서 나와 고정자를 돌아 S극으로 들어간다. 계자와 함께 돈다
  const line = k.mat(P.b, { rough: 0.5, metal: 0, glow: 0.35 });
  const z = FACE + 0.07;
  const loops = [[0.3, 1.53], [0.52, 1.4]].flatMap(([a0, yoke], i) => ([1, -1] as const).map((side) => {
    const o = new THREE.Group();
    const at = (r: number, a: number) => V(r * Math.cos(a), side * r * Math.sin(a), z);
    const pts = [at(0.95, Math.PI - a0), V(-0.45, side * 0.95 * Math.sin(a0), z), V(0, side * 0.95 * Math.sin(a0), z), V(0.45, side * 0.95 * Math.sin(a0), z), at(0.95, a0), at(1.2, a0),
      ...arcPoints(yoke, a0 + 0.12, Math.PI - a0 - 0.12, 0.12).map((q) => V(q.x, side * q.y, z)), at(1.2, Math.PI - a0)];
    o.add(k.tube(pts, 0.013, line, true, 200));
    for (const [r, a, way] of [[1.0, a0, 1], [1.0, Math.PI - a0, -1]] as const) {
      const h = k.mesh(new THREE.ConeGeometry(0.05, 0.14, 16), line);
      h.position.copy(at(r, a));
      h.quaternion.setFromUnitVectors(V(0, 1, 0), V(way * Math.cos(a), way * side * Math.sin(a), 0));
      o.add(h);
    }
    o.userData.inner = i === 1;
    spin.add(o);
    return o;
  }));
  g.add(spin);

  const [n, s] = [1, -1].map((d) => { const o = new THREE.Object3D(); o.position.set(d * 0.72, 0, FACE + 0.03); spin.add(o); return o; });
  const labels: Label<SyncEmfParams>[] = [
    ...ends.map(({ ph, dir, a }): Label<SyncEmfParams> => ({ text: dir > 0 ? ph : `${ph}′`, at: [1.8 * Math.cos(a), 1.8 * Math.sin(a), FACE], color: `--ph-${ph}`, show: (p) => ph === 'a' || p.phases === 'abc', facing: [0, 0, 1] })),
    { text: 'N', at: n, color: '--pole-n', facing: [0, 0, 1] },
    { text: 'S', at: s, color: '--pole-s', facing: [0, 0, 1] },
  ];
  return {
    view: { az: 22, el: 14, dist: 9.6 },
    object: g,
    labels,
    update(t, p) {
      const rotor = (TAU * t * p.speed) / p.turn;
      spin.rotation.z = rotor;
      const e = phaseEmf(rotor);
      for (const c of coils) c.obj.visible = c.ph === 'a' || p.phases === 'abc';
      for (const { ph, dir, m } of ends) { m.group.visible = ph === 'a' || p.phases === 'abc'; m.set(e[ph] * dir * p.speed * p.field); }
      for (const o of loops) o.visible = p.field === 1 || !o.userData.inner;
    },
  };
};
export default syncEmfScene;

import { rod, THREE } from '../../../stage/kit';
import type { Label, SceneFactory } from '../../../stage/types';
import { armatureAngle, outCurrents, REACTION, RAD, rotorAt, TAU, type SyncMode } from './sync-machine.math';
import { BELTS, endMark, FIELD_SLOTS, roundRotor, slotAngle, statorCoils, statorCore } from './sync-machine.parts';

export interface SyncReactionParams {
  mode: SyncMode;
  /** 전류가 기전력보다 늦은 각(도). 앞서면 − */
  psi: number;
  /** 전기자 전류를 흘린다 */
  load: boolean;
  /** 한 주기(초) */
  period: number;
}
const S = { poles: 2, q: 1, rIn: 1, rOut: 1.62, L: 1.3 };
const FACE = S.L / 2;
/** 계자의 자계를 나타내는 화살표의 길이 */
const UNIT = 0.54;

/** 2극 원통형 동기기의 앞면. 계자의 자계와 전기자 전류가 만든 자계가 같은 속도로 돈다 */
const syncReactionScene: SceneFactory<SyncReactionParams> = (k) => {
  const { P } = k;
  const g = new THREE.Group();
  const copper = { a: P.copper, b: P.copper, c: P.copper };
  const { group, radius } = statorCoils(k, S, copper, 0.075, false);
  g.add(statorCore(k, S), group);
  const ends = BELTS.map(([ph, dir], i) => {
    const m = endMark(k, 0.115, P.accent);
    const a = slotAngle(S, i);
    m.group.position.set(radius * Math.cos(a), radius * Math.sin(a), FACE + 0.15);
    g.add(m.group);
    return { ph, dir, m, a };
  });
  const spin = new THREE.Group();
  spin.add(roundRotor(k, { r: 0.92, L: S.L }), k.mesh(rod(0.16, S.L + 0.24, 40), k.mat(P.steel, { metal: 0.8, rough: 0.3 })));
  // 계자 도체의 전류: N극을 0°로 만들려면 90° 쪽에서 앞으로 나온다
  for (const [half, v] of [[0, 1], [Math.PI, -1]] as const) for (const a of FIELD_SLOTS) {
    const m = endMark(k, 0.07, P.copper);
    m.group.position.set(0.8 * Math.cos(a + half), 0.8 * Math.sin(a + half), FACE + 0.08);
    m.set(v);
    spin.add(m.group);
  }
  g.add(spin);
  const field = k.arrow(P.b, 0.04, 0.2);
  const arm = k.arrow(P.c, 0.04, 0.2);
  field.name = 'field'; arm.name = 'armature';
  g.add(field, arm);

  const [n, s] = [1, -1].map((d) => { const o = new THREE.Object3D(); o.position.set(d * 0.84, 0, FACE + 0.03); spin.add(o); return o; });
  const labels: Label<SyncReactionParams>[] = [
    ...ends.map(({ ph, dir, a }): Label<SyncReactionParams> => ({ text: dir > 0 ? ph : `${ph}′`, at: [1.8 * Math.cos(a), 1.8 * Math.sin(a), FACE], color: '--muted', facing: [0, 0, 1] })),
    { text: 'N', at: n, color: '--pole-n', facing: [0, 0, 1] },
    { text: 'S', at: s, color: '--pole-s', facing: [0, 0, 1] },
  ];
  return {
    view: { az: 14, el: 10, dist: 9 },
    object: g,
    labels,
    update(t, p) {
      const wt = (TAU * t) / p.period;
      const rotor = rotorAt(wt);
      spin.rotation.z = rotor;
      const i = outCurrents(wt, p.psi * RAD, p.mode);
      for (const { ph, dir, m } of ends) m.set(p.load ? i[ph] * dir : 0);
      // 두 화살표가 겹치지 않게 회전자의 축에서 조금씩 비켜 놓는다. 전기자의 화살표는 제가 기우는 쪽에 둔다
      const side = p.mode === 'motor' ? 1 : -1;
      const off = p.load ? 0.08 * side : 0;
      const [x, y, z] = [-Math.sin(rotor) * off, Math.cos(rotor) * off, FACE + 0.22];
      field.set3([-x, -y, z], [Math.cos(rotor), Math.sin(rotor), 0], UNIT);
      const a = armatureAngle(wt, p.psi * RAD, p.mode);
      arm.set3([x, y, z], [Math.cos(a), Math.sin(a), 0], p.load ? UNIT * REACTION : 0);
    },
  };
};
export default syncReactionScene;

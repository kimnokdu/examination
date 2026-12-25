import { THREE, V } from '../../../stage/kit';
import { Beads, charge, chargeLines, heads } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';

export interface LinesParams {
  /** 왼쪽과 오른쪽 전하. 0 이면 없다 */
  q: readonly [number, number];
  /** 반지름이 두 배인 두 공(밀도 비교) */
  shells: boolean;
}

const R = 0.26;

/** 두 전하의 전기력선. 전하가 하나면 한가운데에 놓는다 */
export const linesOf = ([qa, qb]: LinesParams['q']) => chargeLines(qa && qb ? [{ q: qa, at: V(-1.05, 0, 0) }, { q: qb, at: V(1.05, 0, 0) }] : [{ q: qa || qb, at: V(0, 0, 0) }], { r: R });

const fieldLines: SceneFactory<LinesParams> = (kit) => {
  const { P, mat, mesh, tube } = kit;
  const root = new THREE.Group();
  const made = new Map<string, { group: THREE.Group; beads: { b: Beads; len: number }[] }>();

  const build = (q: LinesParams['q']) => {
    const group = new THREE.Group();
    const both = q.every(Boolean);
    q.forEach((v, i) => { if (!v) return; const c = charge(kit, v > 0 ? 1 : -1, R * (Math.abs(v) > 1 ? 1.2 : 1)); c.position.x = both ? (i ? 1.05 : -1.05) : 0; group.add(c); });
    const beads = linesOf(q).map((line) => {
      const thin = line.filter((_, i) => i % 4 === 0 || i === line.length - 1);
      const len = line.length * 0.04;
      const b = new Beads(line, mat(P.accent, { glow: 0.5 }), { n: Math.max(1, Math.round(len / 0.9)), r: 0.046 });
      group.add(tube(thin, 0.012, mat(P.muted, { rough: 0.7 }), false, Math.min(90, thin.length * 2)), heads(line, mat(P.text), [0.5], 0.15), b);
      return { b, len };
    });
    root.add(group);
    return { group, beads };
  };

  const shells = new THREE.Group();
  for (const r of [0.85, 1.7]) shells.add(mesh(new THREE.SphereGeometry(r, 48, 32), mat(P.accent, { opacity: 0.1, rough: 0.9 })));
  root.add(shells);

  return {
    view: { az: 24, el: 16, dist: 11 },
    object: root,
    update(t, p) {
      const key = p.q.join();
      let now = made.get(key);
      if (!now) made.set(key, now = build(p.q));
      for (const [k, m] of made) m.group.visible = k === key;
      for (const { b, len } of now.beads) b.move((t * 0.45) / len);
      shells.visible = p.shells;
    },
    labels: [
      // 크기가 다른 두 전하는 어느 쪽이 큰지 이름으로 알린다(돌리면 좌우가 바뀐다)
      { text: '+2Q', at: [-1.05, -0.55, 0], color: '--pole-n', show: (p) => p.q[0] === 2 },
      { text: '−Q', at: [1.05, -0.55, 0], color: '--pole-s', show: (p) => p.q[0] === 2 },
      { text: 'r', at: [0, 0.85, 0], show: (p) => p.shells },
      { text: '2r', at: [0, 1.7, 0], show: (p) => p.shells },
    ],
  };
};
export default fieldLines;

import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, V, type Kit } from '../../../stage/kit';
import { charge } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { A, B, lines, OUT, type Setup, type Spot } from './shield.math';

/** 단면을 x 축 둘레로 돌려 놓는 각(도). 뒤쪽 반에만 그려 앞이 트인다 */
export const TURNS = [0, -45, -90, -135, -180];
const put = ([x, h]: Spot, deg: number) => { const a = (deg * Math.PI) / 180; return V(x, h * Math.cos(a), h * Math.sin(a)); };

/** 속이 빈 도체 공의 뒤쪽 반과 전기력선. 선이 끝나는 자리의 작은 공이 겉면 전하다 */
export default function shield(k: Kit): Scene3D<Setup> {
  const { P } = k;
  const root = new THREE.Group();
  const metal = k.mat(P.steel, { metal: 0.3, rough: 0.5, side: THREE.DoubleSide });
  // z ≤ 0 인 반쪽. 불투명해야 뒤의 선과 전하가 전계 0 인 빈 곳에 비치지 않는다
  for (const r of [A, B]) root.add(k.mesh(new THREE.SphereGeometry(r, 64, 40, Math.PI, Math.PI), metal));
  root.add(k.mesh(new THREE.RingGeometry(A, B, 96), k.mat(P.steel, { metal: 0.45, rough: 0.55, side: THREE.DoubleSide })));

  const q = charge(k, 1, 0.17);
  root.add(q);

  const ground = new THREE.Group();
  const wire = k.mat(P.text, { rough: 0.7 });
  ground.add(k.tube([V(0, -B, 0), V(0, -1.75, 0), V(0, -2.05, 0)], 0.028, wire, false, 8));
  [0.62, 0.4, 0.18].forEach((w, i) => ground.add(k.tube([V(-w / 2, -2.05 - i * 0.12, 0), V(w / 2, -2.05 - i * 0.12, 0)], 0.028, wire, false, 2)));
  root.add(ground);

  const lineMat = k.mat(P.accent, { rough: 0.6, glow: 0.2 });
  const cone = new THREE.ConeGeometry(0.05, 0.15, 12);
  const dot = new THREE.SphereGeometry(0.055, 12, 8);
  let lineGroup: THREE.Group | undefined;
  let shown = '';
  const build = (s: Setup) => {
    const g = new THREE.Group();
    const marks: { at: THREE.Vector3; sign: 1 | -1 }[] = [];
    const tips: THREE.Matrix4[] = [];
    const tubes: THREE.BufferGeometry[] = [];
    for (const l of lines(s)) for (const turn of TURNS) {
      const pts = l.pts.map((p) => put(p, turn));
      const thin = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1);
      if (thin.length < 2) continue;
      tubes.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(thin), thin.length * 2, 0.011, 6));
      const m = Math.floor(pts.length * (l.to === 'far' ? 0.45 : 0.55));
      const dir = pts[Math.min(pts.length - 1, m + 1)].clone().sub(pts[Math.max(0, m - 1)]).normalize();
      tips.push(new THREE.Matrix4().compose(pts[m], new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), V(1, 1, 1)));
      if (l.to === 'inner' || l.to === 'outer') marks.push({ at: pts[pts.length - 1], sign: -1 });
      if (l.from === 'outer') marks.push({ at: pts[0], sign: 1 });
    }
    g.add(k.mesh(mergeGeometries(tubes), lineMat));
    for (const t of tubes) t.dispose();
    const heads = new THREE.InstancedMesh(cone, lineMat, tips.length);
    tips.forEach((m, i) => heads.setMatrixAt(i, m));
    heads.frustumCulled = false;
    g.add(heads);
    for (const sign of [1, -1] as const) {
      const at = marks.filter((m) => m.sign === sign);
      const dots = new THREE.InstancedMesh(dot, k.mat(sign > 0 ? P.north : P.south, { rough: 0.35, metal: 0, glow: 0.2 }), at.length);
      at.forEach((m, i) => dots.setMatrixAt(i, new THREE.Matrix4().makeTranslation(m.at)));
      dots.frustumCulled = false;
      g.add(dots);
    }
    root.add(g);
    return g;
  };

  return {
    view: { az: 20, el: 16, dist: 12.6 },
    object: root,
    labels: [
      { text: (_, p) => (p.grounded ? '접지' : ''), at: [0, -2.1, 0], off: [44, 0], show: (p) => p.grounded },
      { text: '속: 전계 0', at: [0, 0, 0], show: (p) => p.where === 'out' },
      // 속의 전하는 돌려 보면 껍질에 가려지므로 이름표도 뒤에서 흐려지게 한다
      { text: '+Q', at: q, color: '--pole-n', off: [0, -20], facing: [0, 0, 1], show: (p) => p.where === 'in' },
      { text: '+Q', at: q, color: '--pole-n', off: [0, -20], show: (p) => p.where === 'out' },
      { text: (_, p) => (p.where === 'in' && p.grounded ? '밖: 전계 0' : ''), at: [1.9, 1.2, 0], show: (p) => p.where === 'in' && p.grounded },
    ],
    update(_, p) {
      // 막대를 끄는 동안 장면이 쌓이지 않게 자리를 0.1 마다로 맞춘다
      const off = Math.round(p.off * 10) / 10;
      const s: Setup = { where: p.where, grounded: p.grounded, off: p.where === 'in' ? off : 0 };
      const key = `${s.where} ${s.grounded} ${s.off}`;
      if (key !== shown) {
        shown = key;
        if (lineGroup) { root.remove(lineGroup); lineGroup.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry !== cone && o.geometry !== dot && o.geometry.dispose(); }); }
        lineGroup = build(s);
      }
      q.position.set(s.where === 'in' ? s.off : OUT, 0, 0);
      ground.visible = s.grounded;
    },
  };
}

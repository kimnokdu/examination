import { THREE, V } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { BUILDING, SPHERE, floorAt, reachable, rest, rodTips, spots, type Level } from './lps.math';

export interface SphereParams { level: Level; rod: number }

/** 그림의 1 단위 = 10 m. 건물의 가운데(x = 4 m)를 그림의 원점에 둔다 */
const S = 0.1;
const MID = 4;
const X = (x: number) => (x - MID) * S;
export const PERIOD = 14;

const sphere: SceneFactory<SphereParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  root.add(box(9, 0.04, 4, mat(P.muted, { opacity: 0.35, rough: 0.9 }), [0, -0.02, 0], 0));
  const wall = mat(P.paint, { rough: 0.7 });
  for (const b of BUILDING) root.add(box((b.x1 - b.x0) * S - 0.02, b.h * S, (b.z1 - b.z0) * S, wall, [X((b.x0 + b.x1) / 2), (b.h * S) / 2, 0], 0.02));

  const copper = mat(P.copper, { metal: 0.6, rough: 0.35 });
  const rods = new THREE.Group();
  for (const t of rodTips(1)) {
    const rod = kit.mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 12), copper);
    rod.position.set(X(t.x), 0, t.z * S);
    rods.add(rod);
  }
  root.add(rods);

  // 공의 아랫부분과 z = 0 단면의 테두리
  const ball = new THREE.Group();
  const bowls = ([1, 2, 3, 4] as const).map((level) => {
    const r = SPHERE[level] * S;
    const g = new THREE.Group();
    const cap = kit.mesh(new THREE.SphereGeometry(r, 48, 14, 0, Math.PI * 2, Math.PI * 0.64, Math.PI * 0.36), mat(P.accent, { opacity: 0.14, rough: 0.8, side: THREE.DoubleSide }));
    const arc = kit.mesh(new THREE.TorusGeometry(r, 0.022, 8, 96, Math.PI * 0.72), mat(P.accent, { rough: 0.5 }));
    arc.rotation.z = Math.PI * 1.14;
    g.add(cap, arc);
    ball.add(g);
    return g;
  });
  root.add(ball);
  const hub = new THREE.Object3D();
  root.add(hub);
  const contact = kit.mesh(new THREE.SphereGeometry(0.11, 16, 12), mat(P.north, { rough: 0.4 }));
  root.add(contact);

  const all = spots();
  const red = mat(P.north, { rough: 0.5 });
  const green = mat('#2f9e44', { rough: 0.5 });
  const hit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.095, 10, 8), red, all.length);
  const safe = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), green, all.length);
  root.add(hit, safe);
  const hitAt = new THREE.Object3D();
  const safeAt = new THREE.Object3D();
  root.add(hitAt, safeAt);

  const lines = new Map<string, THREE.Object3D>();
  const line = mat(P.text, { rough: 0.6 });
  const cache = new Map<string, boolean[]>();
  let shown = '';

  const settle = (p: SphereParams) => {
    const key = `${p.level}:${p.rod}`;
    if (key === shown) return;
    shown = key;
    const r = SPHERE[p.level];
    const tips = rodTips(p.rod);
    let on = cache.get(key);
    if (!on) { on = all.map((s) => reachable(s, r, tips)); cache.set(key, on); }
    const m = new THREE.Matrix4();
    all.forEach((s, i) => {
      m.makeTranslation(X(s.x), s.y * S, s.z * S);
      const none = new THREE.Matrix4().makeScale(0, 0, 0);
      hit.setMatrixAt(i, on![i] ? m : none);
      safe.setMatrixAt(i, on![i] ? none : m);
    });
    hit.instanceMatrix.needsUpdate = true;
    safe.instanceMatrix.needsUpdate = true;
    // 이름표는 앞쪽(z 가 큰 쪽)의 점에 붙인다
    const pick = (want: boolean) => all.map((s, i) => ({ s, i })).filter(({ i }) => on![i] === want).sort((a, b) => b.s.z - a.s.z || a.s.x - b.s.x)[0];
    for (const [o, want] of [[hitAt, true], [safeAt, false]] as const) {
      const found = pick(want);
      o.userData.has = !!found;
      if (found) o.position.set(X(found.s.x), found.s.y * S, found.s.z * S);
    }
    rods.visible = p.rod > 0;
    rods.children.forEach((rod) => { rod.scale.y = Math.max(p.rod * S, 0.001); rod.position.y = 2.4 + (p.rod * S) / 2; });
    for (const l of lines.values()) l.visible = false;
    let curve = lines.get(key);
    if (!curve) {
      const pts = Array.from({ length: 141 }, (_, i) => { const x = -31 + i * 0.5; return V(X(x), floorAt(x, r, tips, BUILDING, 0.5) * S + 0.02, 0); });
      curve = struts(pts.slice(1).map((q, i) => [pts[i], q] as const), 0.035, line);
      lines.set(key, curve);
      root.add(curve);
    }
    curve.visible = true;
    bowls.forEach((b, i) => { b.visible = i === p.level - 1; });
  };

  return {
    view: { az: 16, el: 12, dist: 15, target: [0, 2.4, 0] },
    object: root,
    labels: [
      { text: '건물', at: [X(-6), 1.0, 0.8] },
      { text: '별채', at: [X(17), 0.35, 0.8] },
      { text: '돌침', at: [X(-14), 2.6, 0.8], off: [-28, 0], show: (p) => p.rod > 0 },
      { text: '회전구체', at: hub, off: [0, -16] },
      { text: '닿는 점', at: contact, off: [34, -10] },
      { text: '빨간 점: 닿는 곳', at: hitAt, off: [-66, -18], show: () => hitAt.userData.has },
      { text: '초록 점: 안 닿는 곳', at: safeAt, off: [-72, 16], show: () => safeAt.userData.has },
      { text: '굵은 선: 공이 내려오는 끝', at: [X(30), 0.35, 0], off: [0, 20] },
    ],
    update(t, p) {
      settle(p);
      const r = SPHERE[p.level];
      const x = MID + 30 * Math.sin((2 * Math.PI * t) / PERIOD - 0.9);
      const at = rest(x, 0, r, rodTips(p.rod));
      ball.position.set(X(x), at.y * S, 0);
      contact.position.set(X(at.touch.x), at.touch.y * S, at.touch.z * S);
      // 이름표는 공의 비스듬한 아랫면에 둔다. 맨 아래는 지붕에 닿아 지붕의 이름으로 읽힌다
      const hx = Math.max(-1.6, Math.min(1.6, X(x) + r * S * 0.62));
      const dx = Math.min(r * 0.9, Math.abs(hx - X(x)) / S);
      hub.position.set(hx, (at.y - Math.sqrt(r * r - dx * dx)) * S, 0);
    },
  };
};
export default sphere;

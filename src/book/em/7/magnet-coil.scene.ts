import { THREE, V } from '../../../stage/kit';
import { Beads, box, coulomb, heads, helix, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { COIL, forceOnMagnet, MAGNET, magnetEmf, magnetFlux, magnetTrip, TRIP } from './induction.math';

export interface MagnetCoilParams {
  /** 코일을 마주 보는 극. 1 이면 N극 */
  pole: 1 | -1;
  closed: boolean;
  /** 코일이 만든 자계와 자석이 받는 힘을 보인다 */
  why: boolean;
}
/** 화살표가 가장 길 때(그림의 눈금) */
export const LONG = 1.15;
const TIMES = Array.from({ length: 401 }, (_, i) => (i / 400) * TRIP.period);
const top = (f: (t: number) => number) => Math.max(...TIMES.map((t) => Math.abs(f(t))));
export const now = (t: number, p: Pick<MagnetCoilParams, 'pole' | 'closed'>) => {
  const { x, v, phase } = magnetTrip(t);
  const e = magnetEmf(x, v, p.pole);
  const i = p.closed ? e : 0; // 저항을 1로 둔다
  return { x, v, phase, e, i, force: forceOnMagnet(x, i, p.pole) };
};
const N = { pole: 1, closed: true } as const;
const [V_MAX, I_MAX, F_MAX] = [top((t) => now(t, N).v), top((t) => now(t, N).i), top((t) => now(t, N).force)];
const stopped = (t: number) => { const { phase } = magnetTrip(t); return phase === 'deep' || phase === 'far'; };
/** 이보다 작은 화살표는 그리지 않는다(가장 클 때의 몫) */
const TINY = 0.03;

const magnetCoil: SceneFactory<MagnetCoilParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  root.position.y = 0.2;
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });

  const wire = helix({ r: COIL.radius, len: COIL.len, turns: COIL.turns, lead: COIL.lead }).map((p) => p.add(V(COIL.at, 0, 0)));
  const [a, b] = [wire[0], wire[wire.length - 1]];
  root.add(kit.tube(wire, 0.032, copper, false, wire.length * 2));
  // 아래로 뺀 두 끝: 전구로 잇거나 끊어 둔다
  const low = a.y - 0.25;
  const left = [a, V(a.x, low, 0), V(COIL.at - 0.14, low, 0)];
  const right = [V(COIL.at + 0.14, low, 0), V(b.x, low, 0), b];
  for (const leg of [left, right]) root.add(kit.tube([leg[0], leg[1]], 0.032, copper, false, 2), kit.tube([leg[1], leg[2]], 0.032, copper, false, 2));
  // 꺼진 전구는 어두운 유리색이다. 켜지면 색과 빛이 함께 바뀐다
  const [dark, lit] = [new THREE.Color('#5d646e'), new THREE.Color('#ffe9a8')];
  const glass = new THREE.MeshStandardMaterial({ color: dark, emissive: new THREE.Color('#ffb300'), roughness: 0.3 });
  const lamp = kit.mesh(new THREE.SphereGeometry(0.17, 24, 16), glass);
  lamp.position.set(COIL.at, low, 0);
  root.add(lamp);
  const beads = new Beads([...wire, right[1], left[1]], flow, { n: 36, r: 0.06, closed: true });
  root.add(beads);
  // 앞쪽을 지나는 자리의 화살촉. fore 는 길을 따라, back 은 거슬러 흐를 때
  const spots = [0.25, 4.25].map((k) => wire[1 + Math.round((k / COIL.turns) * (wire.length - 3))]);
  const tip = (s: 1 | -1) => { const g = new THREE.Group(); for (const q of spots) { const n = V(0, q.y, q.z); const d = V(1, 0, 0).cross(n).normalize().multiplyScalar(s * 0.2); g.add(heads([q.clone().sub(d), q.clone().add(d)], flow, [0.5], 0.27)); } return g; };
  const [plus, minus] = [tip(1), tip(-1)];
  root.add(plus, minus);

  const magnet = new THREE.Group();
  const bar = new THREE.Group();
  const [h, w] = [MAGNET.half, MAGNET.radius * 1.5];
  bar.add(box(h, w, w, mat(P.north, { rough: 0.4 }), [h / 2, 0, 0]), box(h, w, w, mat(P.south, { rough: 0.4 }), [-h / 2, 0, 0]));
  const field = coulomb([{ q: 1, at: V(h, 0, 0) }, { q: -1, at: V(-h, 0, 0) }]);
  const line = mat(P.b, { rough: 0.5, glow: 0.2 });
  for (const deg of [30, 80]) for (let k = 0; k < 4; k++) {
    const r = (deg * Math.PI) / 180;
    const start = V(h + 0.34 * Math.cos(r), 0.34 * Math.sin(r), 0);
    // 위쪽 절반을 그어 축 둘레로 돌린다. 멀리 가는 선은 나가고 들어오는 두 토막이 된다
    const out = trace(field, start, { step: 0.05, bound: 1.75, stop: (q) => q.x < 0 });
    const spin = (q: THREE.Vector3) => q.applyAxisAngle(V(1, 0, 0), ((k + (deg === 30 ? 0.5 : 0)) * Math.PI) / 2);
    const there = out.map((q) => spin(q.clone()));
    const back = out.map((q) => spin(V(-q.x, q.y, q.z))).reverse();
    for (const l of [there, back]) bar.add(kit.tube(l, 0.012, line, false, 60), heads(l, line, [0.55], 0.15));
  }
  magnet.add(bar);
  root.add(magnet);

  const push = kit.arrow(P.force, 0.055, 0.26);
  const go = kit.arrow(P.c, 0.055, 0.26);
  const own = kit.arrow(P.b, 0.075, 0.3);
  const [tagF, tagV, tagN, tagS] = Array.from({ length: 4 }, () => new THREE.Object3D());
  root.add(push, go, own, tagF, tagV, tagN, tagS);

  return {
    view: { az: -24, el: 16, dist: 9.8, target: [-0.1, 0, 0] },
    object: root,
    labels: [
      { text: 'N', at: tagN, color: '--pole-n' },
      { text: 'S', at: tagS, color: '--pole-s' },
      { text: (t) => (stopped(t) ? '멈춤' : '속도'), at: tagV, color: '--ph-c', off: [0, 20] },
      { text: (t, p) => (stopped(t) || !p.closed ? '힘 0' : '힘'), at: tagF, color: '--force', off: [0, -18], show: (p) => p.why },
      { text: (t, p) => (stopped(t) || !p.closed ? '코일의 자계 0' : '코일의 자계'), at: [2.15, 0.85, 0], color: '--ph-b', show: (p) => p.why },
      { text: '끊었다', at: [COIL.at, low + 0.2, 0], off: [0, 22], show: (p) => !p.closed },
    ],
    update(t, p) {
      const s = now(t, p);
      magnet.position.x = s.x;
      bar.rotation.y = p.pole > 0 ? 0 : Math.PI;
      tagN.position.set(s.x + p.pole * h * 0.55, 0, w / 2);
      tagS.position.set(s.x - p.pole * h * 0.55, 0, w / 2);
      // 흐른 전하는 자속이 바뀐 만큼이다. 감은 길은 전류의 + 방향과 거꾸로 간다
      beads.visible = p.closed;
      beads.move(p.closed ? 0.35 * (magnetFlux(s.x, p.pole) - magnetFlux(TRIP.far, p.pole)) : 0);
      const on = Math.abs(s.i) > TINY * I_MAX;
      plus.visible = on && s.i > 0;
      minus.visible = on && s.i < 0;
      lamp.visible = p.closed;
      const glow = Math.min(1, (s.i / I_MAX) ** 2);
      glass.color.lerpColors(dark, lit, glow);
      glass.emissiveIntensity = 1.3 * glow;
      const rear = s.x - h;
      const stick = (arrow: typeof push, value: number, y: number, at = rear) => { arrow.set3([at, y, 0], [1, 0, 0], value); arrow.visible = Math.abs(value) > TINY * LONG; };
      stick(go, (LONG * s.v) / V_MAX, -0.52);
      stick(push, (LONG * s.force) / F_MAX, 0.52);
      const len = (LONG * s.i) / I_MAX;
      stick(own, len, 0, 2.15 - len / 2);
      push.visible &&= p.why;
      own.visible &&= p.why;
      tagV.position.set(rear, -0.52, 0);
      tagF.position.set(rear, 0.52, 0);
    },
  };
};
export default magnetCoil;

import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, struts, turned, veil } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';

export interface OilParams {
  cool: 'ONAN' | 'ONAF' | 'OFAF';
  focus: 'inside' | 'oil' | 'air' | 'cons' | 'buch' | 'guard';
}

/** 기름과 공기의 구슬이 1초에 도는 몫. 시계의 주기 20초에 정수 바퀴가 되게 잡는다 */
const OIL = { ONAN: 0.05, ONAF: 0.1, OFAF: 0.2 };
const AIR = { ONAN: 0.1, ONAF: 0.3, OFAF: 0.3 };

/** 유입변압기. x 가 옆, y 가 위, z 가 앞. 탱크 앞뒤는 속이 비친다 */
export default function oilTransformer(k: Kit): Scene3D<OilParams> {
  const { P } = k;
  const g = new THREE.Group();
  const paint = k.mat(P.paint, { rough: 0.55 });
  const hot = k.mat(P.accent, { glow: 0.55 });
  const steel = k.laminated(P.steel, 8);
  const copper = k.mat(P.copper, { metal: 0.6, rough: 0.35 });
  const porcelain = k.mat(P.muted, { rough: 0.35 });
  const oilBead = k.mat(P.a, { glow: 0.6 });
  const airBead = k.mat(P.muted, { glow: 0.5 });

  // 탱크: 비치는 몸통과 모서리, 뚜껑
  const tankShape = new THREE.BoxGeometry(3, 2.2, 1.6);
  const tank = veil(k, tankShape, P.paint, 0.12);
  tank.position.y = -0.1;
  const edges: [THREE.Vector3, THREE.Vector3][] = [];
  for (const x of [-1.5, 1.5]) for (const z of [-0.8, 0.8]) edges.push([V(x, -1.2, z), V(x, 1, z)]);
  for (const y of [-1.2, 1]) {
    for (const z of [-0.8, 0.8]) edges.push([V(-1.5, y, z), V(1.5, y, z)]);
    for (const x of [-1.5, 1.5]) edges.push([V(x, y, -0.8), V(x, y, 0.8)]);
  }
  g.add(tank, struts(edges, 0.035, paint));

  // 철심과 권선
  for (const x of [-0.85, 0, 0.85]) {
    g.add(box(0.24, 1.5, 0.24, steel, [x, -0.18, 0], 0));
    const coil = k.mesh(new THREE.CylinderGeometry(0.31, 0.31, 1.1, 32), copper);
    coil.position.set(x, -0.18, 0);
    g.add(coil);
  }
  g.add(box(2.1, 0.22, 0.3, steel, [0, 0.66, 0], 0), box(2.1, 0.22, 0.3, steel, [0, -1, 0], 0));

  // 부싱: 뒤의 긴 것이 고압, 앞의 짧은 것이 저압
  const bushing = (x: number, z: number, h: number) => {
    const profile: [number, number][] = [[0.09, 0]];
    for (let y = 0.08; y < h; y += 0.14) profile.push([0.07, y], [0.13, y + 0.05], [0.07, y + 0.1]);
    profile.push([0.04, h + 0.08], [0, h + 0.08]);
    const m = turned(profile, porcelain, 24);
    m.position.set(x, 1, z);
    g.add(m);
  };
  for (const x of [-0.85, -0.25, 0.35]) { bushing(x, -0.45, 0.75); bushing(x, 0.45, 0.35); }

  // 방열기와 위아래 관
  const fin = k.mat(P.paint, { opacity: 0.38, rough: 0.5, side: THREE.DoubleSide });
  const pipes: [THREE.Vector3, THREE.Vector3][] = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) g.add(box(0.42, 1.55, 0.07, fin, [s * 2.08, -0.12, -0.52 + 0.26 * i], 0));
    for (const y of [0.68, -0.92]) pipes.push([V(s * 1.5, y, 0), V(s * 2.08, y, 0)], [V(s * 2.08, y, -0.55), V(s * 2.08, y, 0.55)]);
  }
  g.add(struts(pipes, 0.08, paint, 12));

  // 냉각팬과 송유펌프
  const fans = [-1, 1].map((s) => {
    const fan = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 40).rotateX(Math.PI / 2), paint);
    const blades = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const b = box(0.34, 0.03, 0.14, porcelain, [0, 0, 0], 0);
      const a = (i * Math.PI) / 2;
      b.position.set(0.2 * Math.cos(a), 0, -0.2 * Math.sin(a));
      // 앞서 가는 가장자리가 낮아야 바람을 위로 민다(+y 둘레로 돈다)
      b.rotation.set(-0.35, a, 0, 'YXZ');
      blades.add(b);
    }
    fan.add(rim, blades);
    fan.position.set(s * 2.08, -1.32, 0);
    g.add(fan);
    return { fan, blades };
  });
  const pumps = [-1, 1].map((s) => {
    const pump = k.mesh(new THREE.SphereGeometry(0.19, 20, 14), hot);
    pump.position.set(s * 1.74, -0.92, 0);
    g.add(pump);
    return pump;
  });

  // 기름이 도는 길: 권선 앞을 타고 올라, 위 관으로 방열기에 가서 내려오고, 아래 관으로 돌아온다
  const oil = [-1, 1].map((s) => {
    const path = [V(s * 2.08, 0.68, 0), V(s * 2.08, -0.92, 0), V(s * 1.5, -0.92, 0), V(s * 0.85, -0.85, 0.37), V(s * 0.85, 0.45, 0.37), V(s * 1.5, 0.68, 0)];
    const beads = new Beads(path, oilBead, { n: 16, r: 0.06, closed: true });
    g.add(beads);
    return beads;
  });
  const air = [-1, 1].map((s) => {
    const beads = new Beads([V(s * 2.38, -1.25, 0.3), V(s * 2.38, 1.05, 0.3)], airBead, { n: 5, r: 0.045 });
    g.add(beads);
    return beads;
  });

  // 콘서베이터와 잇는 관, 부흐홀츠 계전기, 흡습 호흡기
  const drum = k.mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.25, 32).rotateX(Math.PI / 2), paint);
  drum.position.set(1.85, 1.95, 0);
  const pipe = struts([[V(1.1, 1, 0), V(1.1, 1.4, 0)], [V(1.1, 1.4, 0), V(1.85, 1.68, 0)]], 0.07, paint, 12);
  const relay = box(0.34, 0.28, 0.3, paint, [1.45, 1.53, 0], 0.05);
  relay.rotation.z = Math.atan2(0.28, 0.75);
  const breatherPipe = struts([[V(1.85, 1.95, 0.6), V(1.85, 1.95, 0.9)], [V(1.85, 1.95, 0.9), V(1.85, 0.9, 0.9)]], 0.035, paint);
  const breather = k.mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.42, 20), paint);
  breather.position.set(1.85, 0.75, 0.9);
  g.add(drum, pipe, relay, breatherPipe, breather);

  // 방압장치와 온도계
  const relief = turned([[0.17, 0], [0.17, 0.16], [0.25, 0.18], [0.25, 0.26], [0, 0.3]], paint, 28);
  relief.position.set(-1.22, 1, 0);
  const dial = k.mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 28).rotateX(Math.PI / 2), paint);
  dial.position.set(-1.2, 0.6, 0.86);
  g.add(relief, dial);

  const on = (focus: OilParams['focus'][]) => (p: OilParams) => focus.includes(p.focus);
  const labels: Label<OilParams>[] = [
    { text: '고압 부싱', at: [-0.85, 1.75, -0.45], off: [-34, -8], show: on(['inside']) },
    { text: '저압 부싱', at: [-0.85, 1.35, 0.45], off: [-40, 2], show: on(['inside']) },
    { text: '권선', at: [0, -0.4, 0.32], show: on(['inside']) },
    { text: '철심', at: [0.85, 0.66, 0.16], off: [12, -8], show: on(['inside']) },
    { text: '방열기', at: [-2.08, 0.2, 0.55], off: [4, -4], show: on(['inside', 'oil']) },
    { text: '데워진 기름', at: [0.85, 0.75, 0.37], off: [0, -10], show: on(['oil']) },
    { text: '식은 기름', at: [1.5, -0.92, 0], off: [4, 24], show: on(['oil']) },
    { text: '냉각팬', at: [-2.08, -1.32, 0.35], off: [10, 16], show: (p) => p.focus === 'air' && p.cool !== 'ONAN' },
    { text: '송유펌프', at: [1.74, -0.92, 0.18], off: [-8, 24], show: (p) => p.focus === 'air' && p.cool === 'OFAF' },
    { text: '공기', at: [2.38, 0.8, 0.3], off: [6, -14], show: on(['air']) },
    { text: '콘서베이터', at: [1.85, 2.25, 0], off: [-20, -10], show: on(['cons', 'buch']) },
    { text: '흡습 호흡기', at: [1.85, 0.75, 1.03], off: [-26, 20], show: on(['cons']) },
    { text: '부흐홀츠 계전기', at: [1.45, 1.53, 0.16], off: [62, 22], color: '--accent', show: on(['buch']) },
    { text: '방압장치', at: [-1.22, 1.3, 0], off: [-14, -14], color: '--accent', show: on(['guard']) },
    { text: '온도계', at: [-1.2, 0.6, 0.9], off: [-10, 22], color: '--accent', show: on(['guard']) },
  ];

  return {
    view: { az: 20, el: 18, dist: 12.4, target: [0, 0.35, 0] },
    object: g,
    labels,
    update(t, p) {
      const forced = p.cool !== 'ONAN';
      for (const { fan, blades } of fans) { fan.visible = forced; blades.rotation.y = t * Math.PI * 2; }
      for (const pump of pumps) pump.visible = p.cool === 'OFAF';
      oil.forEach((b) => { b.move(t * OIL[p.cool]); });
      air.forEach((b) => { b.visible = p.focus === 'air'; b.move(t * AIR[p.cool]); });
      drum.material = breather.material = p.focus === 'cons' ? hot : paint;
      relay.material = p.focus === 'buch' ? hot : paint;
      relief.material = dial.material = p.focus === 'guard' ? hot : paint;
    },
  };
}

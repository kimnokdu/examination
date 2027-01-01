import { THREE, V, extrude, ringShape, type Kit } from '../../../stage/kit';
import { Beads, box, helix, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';

export interface PtCtParams { focus: 'all' | 'pt' | 'ct' | 'earth' }

const LINE_Y = 1.35;
const B_Z = -1.3;
const PT = { x: -1.35, y: -0.05, z: -0.35 };
const CT_X = 1.25;

/** 두 가닥 선로에 단 PT 와 CT. x 가 선로의 방향(왼쪽이 전원), y 가 위, z 가 앞 */
export default function ptCt(k: Kit): Scene3D<PtCtParams> {
  const { P } = k;
  const g = new THREE.Group();
  const bar = k.mat(P.alu, { metal: 0.6, rough: 0.35 });
  const steel = k.laminated(P.steel, 8);
  const copper = k.mat(P.copper, { metal: 0.6, rough: 0.35 });
  const second = k.mat(P.accent, { metal: 0.2, rough: 0.45 });
  const wire = k.mat(P.muted, { rough: 0.6 });
  const hot = k.mat(P.b, { glow: 0.5 });
  const bead = k.mat(P.a, { glow: 0.6 });

  // 선로 두 가닥
  for (const z of [0, B_Z]) {
    const m = k.mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.8, 24).rotateZ(Math.PI / 2), bar);
    m.position.set(0, LINE_Y, z);
    g.add(m);
  }

  // PT: 네모 철심의 왼쪽 다리에 1차(가늘고 많이), 오른쪽 다리에 2차(굵고 적게)
  for (const [x, y, w, h] of [[-0.55, 0, 0.3, 1.5], [0.55, 0, 0.3, 1.5], [0, 0.6, 0.8, 0.3], [0, -0.6, 0.8, 0.3]]) g.add(box(w, h, 0.34, steel, [PT.x + x, PT.y + y, PT.z], 0));
  const coil = (x: number, r: number, len: number, turns: number, thick: number, m: THREE.Material) => {
    const pts = helix({ r, len, turns }).map((p) => V(PT.x + x - p.y, PT.y + p.x, PT.z + p.z));
    g.add(k.tube(pts, thick, m, false, turns * 20));
    return [pts[0], pts[pts.length - 1]];
  };
  const [p0, p1] = coil(-0.55, 0.32, 0.84, 24, 0.016, copper);
  const [s0, s1] = coil(0.55, 0.31, 0.5, 4, 0.036, second);
  // 1차의 두 끝은 두 선에, 곧 선로와 나란히(병렬)
  const taps = struts([
    [p1, V(p1.x, 0.78, PT.z)], [V(p1.x, 0.78, PT.z), V(p1.x, 0.78, 0)], [V(p1.x, 0.78, 0), V(p1.x, LINE_Y, 0)],
    [p0, V(PT.x - 1.05, p0.y, PT.z)], [V(PT.x - 1.05, p0.y, PT.z), V(PT.x - 1.05, p0.y, B_Z)], [V(PT.x - 1.05, p0.y, B_Z), V(PT.x - 1.05, LINE_Y, B_Z)],
  ], 0.03, copper);
  g.add(taps);

  // CT: 선로 한 가닥이 그대로 1차다. 고리 철심에 2차를 여러 번 감는다
  const core = k.mesh(extrude(ringShape(0.34, 0.6), 0.34), steel);
  core.rotation.y = Math.PI / 2;
  core.position.set(CT_X, LINE_Y, 0);
  g.add(core);
  const TURNS = 16;
  // θ 가 커지는 쪽은 +x 전류의 자속과 같은 쪽, 감긴 전류는 그 반대로 기자력을 만든다
  const ringCoil = Array.from({ length: TURNS * 14 + 1 }, (_, i) => {
    const u = i / (TURNS * 14);
    const th = (205 + 310 * u) * (Math.PI / 180);
    const al = u * TURNS * 2 * Math.PI;
    const r = 0.47 + 0.18 * Math.cos(al);
    return V(CT_X + 0.225 * Math.sin(al), LINE_Y + r * Math.cos(th), r * Math.sin(th));
  });
  g.add(k.tube(ringCoil, 0.026, second, false, TURNS * 28));

  // 계기: 앞을 보는 둥근 판
  const meter = (x: number, turn: number) => {
    const face = k.mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 40).rotateX(Math.PI / 2), k.mat(P.surface, { rough: 0.8 }));
    const rim = k.mesh(new THREE.TorusGeometry(0.38, 0.04, 10, 48), k.mat(P.paint, { rough: 0.5 }));
    const o = new THREE.Group();
    rim.position.z = 0.06;
    o.add(face, rim, struts([[V(0, -0.14, 0.09), V(-0.3 * Math.sin(turn), -0.14 + 0.4 * Math.cos(turn), 0.09)]], 0.018, k.mat(P.north)));
    o.position.set(x, -1.25, 0.75);
    g.add(o);
  };
  meter(0.15, -0.5);
  meter(1.85, -0.5);

  // 2차의 배선: PT → 퓨즈 → 전압계, CT → 전류계
  const path = (pts: THREE.Vector3[]) => pts.slice(1).map((q, i): [THREE.Vector3, THREE.Vector3] => [pts[i], q]);
  const ptHigh = [s1, V(0.3, s1.y, PT.z), V(0.3, s1.y, 0.6), V(0.3, -0.9, 0.72)];
  const ptLow = [s0, V(-0.0, s0.y, PT.z), V(-0.0, s0.y, 0.6), V(-0.0, -0.9, 0.72)];
  const ctIn = [V(1.98, -0.9, 0.72), V(1.98, 0.35, 0.6), V(1.98, 0.35, -0.2), ringCoil[0]];
  const ctOut = [ringCoil[ringCoil.length - 1], V(1.72, 0.55, 0.3), V(1.72, 0.2, 0.6), V(1.72, -0.9, 0.72)];
  g.add(struts([ptHigh, ptLow, ctIn, ctOut].flatMap(path), 0.026, wire));
  const fuse = k.mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 20).rotateX(Math.PI / 2), k.mat(P.paint, { rough: 0.5 }));
  fuse.position.set(0.3, s1.y, 0.22);
  g.add(fuse);

  // 2차의 한쪽을 땅에 잇는 선과 접지판
  const earth = new THREE.Group();
  for (const [x, top] of [[-0.0, -0.62], [1.72, -0.62]] as const) {
    earth.add(struts([[V(x, top, 0.67), V(x - 0.55, top, 0.67)], [V(x - 0.55, top, 0.67), V(x - 0.55, -1.75, 0.67)]], 0.026, hot));
    for (const [i, w] of [0.36, 0.24, 0.12].entries()) earth.add(box(w, 0.035, 0.05, hot, [x - 0.55, -1.75 - 0.09 * i, 0.67], 0));
  }
  g.add(earth);

  const lineA = new Beads([V(-2.9, LINE_Y, 0.13), V(2.9, LINE_Y, 0.13)], bead, { n: 16, r: 0.055 });
  const leadIn = new Beads(ctIn, bead, { n: 8, r: 0.045 });
  const leadOut = new Beads(ctOut, bead, { n: 7, r: 0.045 });
  g.add(lineA, leadIn, leadOut);

  const on = (...f: PtCtParams['focus'][]) => (p: PtCtParams) => f.includes(p.focus);
  const labels: Label<PtCtParams>[] = [
    { text: '전원 쪽', at: [-2.7, LINE_Y, 0], off: [6, -18], show: on('all') },
    { text: '부하 쪽', at: [2.7, LINE_Y, 0], off: [-8, -18], show: on('all') },
    { text: 'PT', at: [PT.x, PT.y + 0.6, PT.z + 0.18], show: on('all') },
    { text: 'CT', at: [CT_X, LINE_Y + 0.66, 0], off: [0, -10], show: on('all') },
    { text: '1차 권선', at: [PT.x - 0.55, PT.y - 0.2, PT.z + 0.34], facing: [0, 0, 1], color: '--m-copper', show: on('pt') },
    { text: '2차 권선', at: [PT.x + 0.55, PT.y - 0.4, PT.z + 0.32], facing: [0, 0, 1], color: '--accent', show: on('pt') },
    { text: '퓨즈', at: [0.3, s1.y, 0.22], off: [20, -12], show: on('pt') },
    { text: '1차 = 선로', at: [CT_X + 1.1, LINE_Y, 0.1], off: [0, -16], show: on('ct') },
    { text: '2차 권선', at: [CT_X, LINE_Y + 0.66, 0], off: [0, -12], color: '--accent', show: on('ct') },
    { text: '전압계', at: [0.15, -1.62, 0.8], off: [0, 12], show: on('all', 'pt', 'earth') },
    { text: '전류계', at: [1.85, -1.62, 0.8], off: [0, 12], show: on('all', 'ct', 'earth') },
    { text: '접지', at: [-0.55, -2.0, 0.67], off: [0, 12], color: '--ph-b', show: on('earth') },
    { text: '접지', at: [1.17, -2.0, 0.67], off: [0, 12], color: '--ph-b', show: on('earth') },
  ];
  return {
    view: { az: 24, el: 16, dist: 11.5, target: [0, -0.05, 0] },
    object: g,
    labels,
    update(t, p) {
      // 교류라서 앞뒤로 흔들린다. 1차가 +x 로 갈 때 2차는 전류계에서 코일로 들어간다
      const s = -Math.cos((t * 2 * Math.PI) / 4);
      lineA.move(0.05 * s);
      leadIn.move(0.09 * s);
      leadOut.move(0.09 * s);
      for (const b of [lineA, leadIn, leadOut]) b.visible = p.focus !== 'pt';
      earth.visible = p.focus === 'earth';
    },
  };
}

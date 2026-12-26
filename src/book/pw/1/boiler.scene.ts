import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, heads, struts, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';

export interface BoilerParams {
  /** 가리키는 곳 */
  pick: 'all' | 'furnace' | 'drum' | 'super' | 'reheat' | 'eco' | 'clean';
}

type P3 = THREE.Vector3;
/** 꺾은선 관(속이 찬 가는 관) */
function line(k: Kit, pts: P3[], r: number, color: string, opacity = 1): THREE.Mesh {
  const curve = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 1; i < pts.length; i++) curve.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 24, r, 8, false), k.mat(color, { opacity, rough: 0.4, metal: 0.2 }));
}
/** y0~y1 을 오르내리며 z 로 나아가는 관(매달린 과열기) */
const hanging = (x: number, y0: number, y1: number, z0: number, z1: number, n: number): P3[] =>
  Array.from({ length: n }, (_, i) => { const z = z0 + ((z1 - z0) * i) / (n - 1); return i % 2 ? [V(x, y0, z), V(x, y1, z)] : [V(x, y1, z), V(x, y0, z)]; }).flat();
/** x0~x1 을 오가며 y 로 올라가는 관(절탄기) */
const lying = (x0: number, x1: number, y0: number, y1: number, z: number, n: number): P3[] =>
  Array.from({ length: n }, (_, i) => { const y = y0 + ((y1 - y0) * i) / (n - 1); return i % 2 ? [V(x1, y, z), V(x0, y, z)] : [V(x0, y, z), V(x1, y, z)]; }).flat();

/**
 * 큰 화력발전 보일러를 옆에서 자른 모습을 줄인 것. 왼쪽이 화로, 위가 과열기와 재열기, 내려가는 길에 절탄기와 공기예열기,
 * 그 뒤로 집진장치, 탈황, 굴뚝. 연소가스는 왼쪽 아래에서 시작해 굴뚝으로 나간다.
 */
export default function boiler(k: Kit): Scene3D<BoilerParams> {
  const { P } = k;
  const g = new THREE.Group();
  const [water, steam, gas, air] = [P.south, P.c, P.a, P.muted];
  const bead = (c: string) => k.mat(c, { glow: 0.45, rough: 0.3, metal: 0 });
  const wall = k.mat(P.iron, { opacity: 0.16, side: THREE.DoubleSide, rough: 0.8 });
  const edge = k.mat(P.muted, { rough: 0.7 });
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.4 });

  // 화로, 수평 연도, 내려가는 연도: 옅은 벽과 모서리
  const rooms: [number, number, number, number][] = [[-2.2, -0.7, -1.65, 1.4], [-0.7, 1.15, 0.6, 1.4], [0.35, 1.15, -1.5, 0.6]];
  for (const [x0, x1, y0, y1] of rooms) g.add(box(x1 - x0, y1 - y0, 1.2, wall, [(x0 + x1) / 2, (y0 + y1) / 2, 0], 0));
  const outline = [[-2.2, -1.65], [-2.2, 1.4], [1.15, 1.4], [1.15, -1.5], [0.35, -1.5], [0.35, 0.6], [-0.7, 0.6], [-0.7, -1.65], [-2.2, -1.65]];
  const pairs: [P3, P3][] = [];
  for (const z of [-0.6, 0.6]) outline.slice(1).forEach(([x, y], i) => pairs.push([V(outline[i][0], outline[i][1], z), V(x, y, z)]));
  for (const [x, y] of outline.slice(1)) pairs.push([V(x, y, -0.6), V(x, y, 0.6)]);
  g.add(struts(pairs, 0.014, edge, 6));

  // 수냉벽: 화로의 왼쪽 벽과 뒷벽의 수직관
  const tubes: [P3, P3][] = [];
  for (let i = 0; i < 7; i++) tubes.push([V(-2.13, -1.55, -0.48 + i * 0.16), V(-2.13, 1.35, -0.48 + i * 0.16)]);
  for (let i = 0; i < 7; i++) tubes.push([V(-2.0 + i * 0.19, -1.55, -0.54), V(-2.0 + i * 0.19, 1.35, -0.54)]);
  g.add(struts(tubes, 0.028, k.mat(water, { rough: 0.35, metal: 0.25 }), 8));
  // 아래 헤더, 드럼, 강수관
  g.add(struts([[V(-2.13, -1.6, -0.55), V(-2.13, -1.6, 0.6)], [V(-2.13, -1.6, -0.55), V(-0.8, -1.6, -0.55)]], 0.07, k.mat(water, { rough: 0.35 })));
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 32), k.mat(P.steel, { metal: 0.45, rough: 0.4, opacity: 0.6 }));
  drum.rotation.x = Math.PI / 2;
  drum.position.set(-2.0, 1.82, 0);
  g.add(drum, box(0.36, 0.05, 1.22, k.mat(water, { opacity: 0.6 }), [-2.0, 1.72, 0], 0));
  const downPts = [V(-2.2, 1.7, 0.6), V(-2.55, 1.6, 0.6), V(-2.55, -1.6, 0.6), V(-2.13, -1.6, 0.6)];
  g.add(line(k, downPts, 0.07, water, 0.85));
  const riserPts = [V(-2.13, -1.6, 0.48), V(-2.13, 1.35, 0.48), V(-2.0, 1.6, 0.48)];
  g.add(line(k, riserPts, 0.03, water));

  // 과열기, 재열기, 절탄기
  const shPts = [V(-2.0, 2.05, 0), V(-0.3, 1.75, -0.42), ...hanging(-0.3, 0.72, 1.28, -0.42, 0.42, 7), V(-0.3, 1.75, 0.42), V(-0.3, 2.35, 0.42)];
  g.add(line(k, shPts, 0.035, steam));
  const rhPts = [V(0.75, 2.35, -0.42), V(0.25, 1.75, -0.42), ...hanging(0.25, 0.72, 1.28, -0.42, 0.42, 7), V(0.25, 1.75, 0.42), V(1.75, 1.8, 0.6)];
  g.add(line(k, rhPts, 0.035, steam));
  const ecoPts = [V(1.6, -0.02, 0.75), V(0.47, -0.02, 0.3), ...lying(0.47, 1.03, -0.02, 0.44, 0.3, 6), V(0.47, 0.44, 0.3), V(0.47, 0.44, -0.75), V(0.2, 0.55, -0.75), V(0.0, 1.82, -0.75), V(-2.0, 1.82, -0.65)];
  g.add(line(k, ecoPts, 0.035, water), line(k, lying(0.47, 1.03, -0.02, 0.44, -0.3, 6), 0.035, water));
  // 탈질: 촉매층
  g.add(box(0.72, 0.1, 1.1, k.mat(P.alu, { opacity: 0.75 }), [0.75, -0.28, 0], 0));
  // 공기예열기: 가스가 관 속을 내려가고 공기가 관 둘레를 지난다
  const aph: [P3, P3][] = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) aph.push([V(0.47 + i * 0.14, -1.05, -0.4 + j * 0.2), V(0.47 + i * 0.14, -0.55, -0.4 + j * 0.2)]);
  g.add(struts(aph, 0.035, steel, 8), box(0.76, 0.04, 1.1, edge, [0.75, -0.53, 0], 0), box(0.76, 0.04, 1.1, edge, [0.75, -1.07, 0], 0));
  // 송풍기와 공기 길, 버너
  const fan = turned([[0.02, -0.12], [0.26, -0.12], [0.26, 0.12], [0.02, 0.12]], steel, 24);
  fan.rotation.x = Math.PI / 2;
  fan.position.set(-0.15, -0.45, 0.9);
  // 송풍기의 날개
  const spokes: [P3, P3][] = [0, 1, 2].map((i) => { const a = (i * Math.PI) / 3; const d = V(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0); return [V(-0.15, -0.45, 1.03).sub(d), V(-0.15, -0.45, 1.03).add(d)]; });
  g.add(struts(spokes, 0.025, edge, 8));
  const airPts = [V(-0.15, -0.45, 0.9), V(0.75, -0.68, 0.9), V(0.75, -0.68, 0.15), V(0.75, -0.95, 0.15), V(0.75, -0.95, 0.9), V(-0.55, -1.1, 0.9), V(-1.45, -1.25, 0.9), V(-1.45, -1.25, 0.55)];
  g.add(fan, line(k, airPts, 0.07, air, 0.4));
  const flames = [-0.3, 0.3].map((z) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 20), k.mat(gas, { opacity: 0.7, glow: 0.8 }));
    f.position.set(-1.45, -0.95, z);
    g.add(f);
    return f;
  });
  g.add(box(0.22, 0.16, 0.9, edge, [-1.45, -1.32, 0.1], 0));
  // 연도, 집진장치, 탈황 흡수탑, 굴뚝
  const duct = k.mat(P.iron, { opacity: 0.25, side: THREE.DoubleSide });
  g.add(box(1.9, 0.34, 0.6, duct, [2.05, -1.33, 0], 0));
  g.add(box(0.6, 0.8, 0.9, k.mat(P.iron, { opacity: 0.45 }), [1.65, -1.2, 0], 0.04));
  const plates: [P3, P3][] = [];
  for (let i = 0; i < 4; i++) plates.push([V(1.47 + i * 0.12, -1.5, 0.3), V(1.47 + i * 0.12, -0.9, 0.3)], [V(1.47 + i * 0.12, -1.5, -0.3), V(1.47 + i * 0.12, -0.9, -0.3)]);
  g.add(struts(plates, 0.018, steel));
  const tower = turned([[0.34, -0.7], [0.34, 0.55], [0.18, 0.75]], k.mat(P.alu, { opacity: 0.7, side: THREE.DoubleSide }), 32);
  tower.position.set(2.45, -0.9, 0);
  const stack = turned([[0.26, -1.65], [0.17, 2.0]], k.mat(P.muted, { opacity: 0.45, side: THREE.DoubleSide }), 32);
  stack.position.set(3.2, 0, 0);
  g.add(tower, stack, grid(k, 8, 8, -1.85));

  // 흐름: 연소가스
  const gasPts = [V(-1.45, -1.0, 0), V(-1.45, 1.0, 0), V(-0.9, 1.05, 0), V(0.75, 1.05, 0), V(0.75, -1.33, 0), V(2.45, -1.33, 0), V(2.45, -0.3, 0), V(2.8, -0.3, 0), V(3.2, -0.3, 0), V(3.2, 2.25, 0)];
  g.add(line(k, [V(2.45, -0.15, 0), V(2.45, -0.3, 0), V(3.2, -0.3, 0)], 0.09, P.iron, 0.3));
  const gasB = new Beads(gasPts, bead(gas), { n: 40, r: 0.065 });
  g.add(gasB, heads(gasPts, bead(gas), [0.09, 0.27, 0.45, 0.97], 0.26));
  // 물, 증기, 공기
  const waterRuns: [P3[], number][] = [[ecoPts, 16], [downPts, 11], [riserPts, 10]];
  const steamRuns: [P3[], number][] = [[shPts, 24], [rhPts, 22]];
  const flows = [
    ...waterRuns.map(([pts, n]) => ({ b: new Beads(pts, bead(water), { n, r: 0.065 }), speed: 0.1 })),
    ...steamRuns.map(([pts, n]) => ({ b: new Beads(pts, bead(steam), { n, r: 0.065 }), speed: 0.08 })),
    { b: new Beads(airPts, bead(air), { n: 14, r: 0.055 }), speed: 0.14 },
  ];
  for (const f of flows) g.add(f.b);

  const BEHIND: [number, number, number] = [0.5, 0.87, 0];
  const is = (...w: BoilerParams['pick'][]) => (p: BoilerParams) => w.includes(p.pick);
  return {
    view: { az: 8, el: 12, dist: 12, target: [0.3, 0.25, 0] },
    object: g,
    update(t) {
      gasB.move(t * 0.07);
      for (const f of flows) f.b.move(t * f.speed);
      flames.forEach((f, i) => f.scale.set(1, 1 + 0.12 * Math.sin(t * 9 + i * 2), 1));
    },
    // 굴뚝 앞의 처리 장치는 왼쪽(270°)에서 보면 보일러 뒤에 있으므로 그때만 흐려지게 한다
    // 이름은 가리키는 것의 바로 위나 겉에 둔다. 옆으로 밀면 돌렸을 때 다른 것의 이름으로 읽힌다.
    // 옆에서 보면 모두 한 줄에 서므로 높이를 서로 엇갈리게 한다
    labels: [
      { text: '화로', at: [-1.45, -0.35, 0], show: is('all', 'furnace') },
      { text: '버너', at: [-1.45, -1.32, 0.1], off: [0, 18], show: is('furnace') },
      { text: '압입 송풍기', at: [-0.15, -0.45, 0.9], off: [0, -26], facing: [0, 0, 1], show: is('furnace') },
      { text: '드럼', at: [-2.0, 2.1, 0], off: [0, -10], show: is('all', 'drum') },
      { text: '강수관', at: [-2.55, -0.9, 0.6], facing: [-0.42, 0.87, 0.27], show: is('drum') },
      { text: '수냉벽', at: [-1.4, 0.9, -0.54], show: is('drum') },
      { text: '과열기', at: [-0.3, 0.72, 0], off: [0, 14], show: is('all', 'super') },
      { text: '터빈으로', at: [-0.3, 2.35, 0.42], off: [0, -12], color: '--ph-c', show: is('super') },
      { text: '재열기', at: [0.25, 1.35, 0], off: [0, -12], show: is('all', 'reheat') },
      { text: '고압터빈에서', at: [0.75, 2.35, -0.42], off: [0, -12], color: '--ph-c', show: is('reheat') },
      { text: '저압터빈으로', at: [1.75, 1.8, 0.6], off: [0, 14], color: '--ph-c', show: is('reheat') },
      { text: '절탄기', at: [0.75, 0.2, 0.3], show: is('all', 'eco') },
      { text: '급수', at: [1.6, -0.02, 0.75], off: [0, -12], color: '--pole-s', show: is('eco') },
      { text: '공기예열기', at: [0.75, -0.8, 0.4], show: is('all', 'eco') },
      { text: '탈질', at: [0.75, -0.28, 0.55], off: [0, 11], show: is('clean') },
      { text: '집진장치', at: [1.65, -1.55, 0.45], off: [0, 16], facing: BEHIND, show: is('all', 'clean') },
      { text: '탈황', at: [2.45, -0.15, 0], off: [0, -16], facing: BEHIND, show: is('clean') },
      { text: '굴뚝', at: [3.2, 1.85, 0], show: is('all', 'clean') },
    ],
  };
}

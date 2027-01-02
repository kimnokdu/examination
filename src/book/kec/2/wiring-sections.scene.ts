import { THREE, V, type Kit } from '../../../stage/kit';
import { box, dim, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { SPAN, type Method } from './wiring.math';

export interface SectionParams { method: Method }

const METHODS: Method[] = ['pvc', 'metal', 'mold', 'duct', 'cable', 'insulator', 'tray'];
const NAME: Record<Method, string> = { pvc: '합성수지관', metal: '금속관', duct: '금속덕트', cable: '케이블', insulator: '애자', tray: '케이블트레이', track: '라이팅덕트', mold: '합성수지몰드' };
/** 1 m 의 길이(그림 단위)와 배선의 양 끝 */
const [S, L] = [1.25, 1.9];
/** 지지점을 놓는 간격[m]. 수치가 없는 공사는 보기로 놓는다 */
const span = (m: Method) => SPAN[m] ?? 2;

export default function scene(kit: Kit): Scene3D<SectionParams> {
  const root = new THREE.Group();
  const wallMat = kit.mat(kit.P.line, { rough: 0.9, metal: 0 });
  const steel = kit.mat(kit.P.steel, { rough: 0.5, metal: 0.5 });
  const iron = kit.mat(kit.P.iron, { rough: 0.6 });
  const paint = kit.mat(kit.P.paint, { rough: 0.7, metal: 0, opacity: 0.45 });
  const shell = kit.mat(kit.P.steel, { rough: 0.4, metal: 0.3, opacity: 0.4, side: THREE.DoubleSide });
  const skin = kit.mat(kit.P.iron, { rough: 0.7, metal: 0 });
  const copper = kit.mat(kit.P.copper, { metal: 0.7, rough: 0.35 });
  // 애자는 흰 벽과 회색 전선 사이에서 보이게 칠 색으로 그린다
  const porcelain = kit.mat(kit.P.paint, { rough: 0.35, metal: 0 });
  // 조영재(벽)
  // 한 면만 그려, 뒤로 돌리면 벽이 비켜난다
  const wall = kit.mesh(new THREE.PlaneGeometry(2 * L * S + 0.9, 2.3), wallMat);
  wall.position.z = -0.6;
  root.add(wall);

  /** x 를 따라 가는 절연전선 하나. 오른쪽 끝은 벗겨 도체를 보인다 */
  const wire = (g: THREE.Group, y: number, z: number, r = 0.08) => {
    g.add(struts([[V(-L * S, y, z), V(L * S + 0.25, y, z)]], r, skin, 16));
    g.add(struts([[V(L * S + 0.25, y, z), V(L * S + 0.55, y, z)]], r * 0.55, copper, 12));
  };
  const tube = (r: number, m: THREE.Material) => {
    const t = kit.mesh(new THREE.CylinderGeometry(r, r, 2 * L * S, 32, 1, true).rotateZ(Math.PI / 2), m);
    t.renderOrder = 2;
    return t;
  };
  const three = (g: THREE.Group) => { wire(g, -0.09, -0.06); wire(g, -0.09, 0.14); wire(g, 0.09, 0.04); };

  const groups = Object.fromEntries(METHODS.map((m) => {
    const g = new THREE.Group();
    const d = (span(m) * S) / 2;
    const at = [-d, d];
    if (m === 'pvc' || m === 'metal') {
      three(g);
      g.add(tube(0.3, m === 'pvc' ? paint : shell));
      // 새들: 관을 감아 벽에 붙인다
      for (const x of at) {
        const saddle = kit.mesh(new THREE.TorusGeometry(0.31, 0.05, 10, 32).rotateY(Math.PI / 2), iron);
        saddle.position.set(x, 0, 0);
        g.add(saddle, box(0.12, 0.14, 0.32, iron, [x, 0, -0.43]));
      }
    } else if (m === 'mold') {
      // 조영재에 붙인 홈 틀: 바닥, 두 옆, 비치게 그린 뚜껑
      g.add(box(2 * L * S, 0.62, 0.05, paint, [0, 0, -0.56], 0), box(2 * L * S, 0.62, 0.05, paint, [0, 0, -0.24], 0));
      for (const y of [-0.31, 0.31]) g.add(box(2 * L * S, 0.05, 0.32, paint, [0, y, -0.4], 0));
      for (const y of [-0.16, 0, 0.16]) wire(g, y, -0.45, 0.07);
      for (const x of at) g.add(box(0.09, 0.09, 0.04, iron, [x, 0.22, -0.2]));
    } else if (m === 'duct') {
      const [h, w] = [0.6, 0.8];
      const z = -0.56 + w / 2;
      g.add(box(2 * L * S, 0.05, w, steel, [0, -h / 2, z], 0), box(2 * L * S, 0.05, w, shell, [0, h / 2, z], 0), box(2 * L * S, h, 0.05, steel, [0, 0, z - w / 2], 0));
      g.add(box(2 * L * S, h, 0.05, shell, [0, 0, z + w / 2], 0));
      three(g); wire(g, -0.18, -0.34); wire(g, -0.18, 0.06);
      for (const x of at) g.add(box(0.16, h + 0.14, 0.07, iron, [x, 0, z - w / 2 - 0.05]), box(0.16, 0.06, w + 0.08, iron, [x, -h / 2 - 0.06, z]));
    } else if (m === 'cable') {
      // 외장 속에 절연전선 세 가닥
      three(g);
      const sheath = kit.mesh(new THREE.CylinderGeometry(0.24, 0.24, 2 * L * S, 32, 1, false).rotateZ(Math.PI / 2), kit.mat(kit.P.muted, { rough: 0.8, metal: 0, opacity: 0.55 }));
      g.add(sheath);
      for (const x of at) {
        const saddle = kit.mesh(new THREE.TorusGeometry(0.25, 0.045, 10, 32).rotateY(Math.PI / 2), iron);
        saddle.position.set(x, 0, 0);
        g.add(saddle, box(0.1, 0.12, 0.36, iron, [x, 0, -0.41]));
      }
    } else if (m === 'insulator') {
      for (const y of [-0.45, 0, 0.45]) {
        wire(g, y, -0.08, 0.06);
        for (const x of at) {
          const knob = kit.mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.36, 20).rotateX(Math.PI / 2), porcelain);
          knob.position.set(x, y, -0.37);
          g.add(knob);
        }
      }
    } else {
      // 사다리형 트레이: 눕힌 사다리 위에 케이블을 한 층으로 놓는다
      for (const z of [-0.5, 0.5]) g.add(box(2 * L * S, 0.22, 0.06, steel, [0, -0.11, z], 0));
      for (let x = -L * S + 0.2; x < L * S; x += 0.5) g.add(box(0.1, 0.05, 1, steel, [x, -0.2, 0], 0));
      for (const z of [-0.3, 0, 0.3]) wire(g, -0.06, z, 0.11);
      for (const x of at) g.add(box(0.12, 0.08, 1.2, iron, [x, -0.28, -0.02]), struts([[V(x, -0.3, 0.5), V(x, -0.85, -0.55)]], 0.035, iron));
    }
    // 지지점 사이의 치수
    if (SPAN[m] !== null) g.add(dim(kit, V(-d, -0.9, 0), V(d, -0.9, 0), kit.P.accent), struts(at.map((x) => [V(x, -0.2, 0), V(x, -1.0, 0)] as const), 0.008, kit.mat(kit.P.accent)));
    root.add(g);
    return [m, g];
  })) as Record<Method, THREE.Group>;

  const support = new THREE.Object3D();
  const end = new THREE.Object3D();
  root.add(support, end);
  end.position.set(L * S - 0.2, 0, 0);

  const labels: Label<SectionParams>[] = [
    { text: (_, p) => (SPAN[p.method] === null ? '지지점 거리: KEC 수치 없음' : `지지점 사이 ${SPAN[p.method]} m 이하`), at: [0, -0.9, 0], off: [0, 16] },
    { text: (_, p) => NAME[p.method], at: [-1.0, 0.35, 0], off: [0, -24] },
    { text: '지지점', at: support, off: [0, -22], show: (p) => p.method !== 'mold' },
    { text: (_, p) => (p.method === 'tray' ? '케이블' : p.method === 'cable' ? '심선' : '전선'), at: end, off: [4, 18] },
    { text: '조영재', at: [-1.9, 1.0, -0.56], facing: [0, 0, 1] },
  ];

  return {
    view: { az: 28, el: 18, dist: 12, target: [0, 0, 0] },
    object: root,
    labels,
    update(_, p) {
      for (const m of METHODS) groups[m].visible = m === p.method;
      support.position.set((span(p.method) * S) / 2, p.method === 'insulator' ? 0.55 : 0.34, p.method === 'duct' ? 0.2 : 0);
    },
  };
}

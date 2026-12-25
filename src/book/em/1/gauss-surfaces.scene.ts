import { THREE, V } from '../../../stage/kit';
import { box, charge, dim, struts } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { ARROW, CAP, gauss, LENGTH, THIN, THIN_FROM, type Source } from './gauss-surfaces.math';

export interface SurfaceParams { source: Source; r: number }

const TAU = 2 * Math.PI;

const gaussSurfaces: SceneFactory<SurfaceParams> = (kit) => {
  const { P, mat, mesh } = kit;
  const root = new THREE.Group();
  const skin = mat(P.accent, { opacity: 0.14, rough: 0.8, side: THREE.DoubleSide });
  const edge = mat(P.accent, { rough: 0.6 });
  const field = (n: number, group: THREE.Group, color = P.accent, r = 0.024, head = 0.14) => Array.from({ length: n }, () => { const a = kit.arrow(color, r, head); group.add(a); return a; });
  const ring = (radius: number) => Array.from({ length: 48 }, (_, i) => {
    const at = (k: number) => V(0, radius * Math.cos((k * TAU) / 48), radius * Math.sin((k * TAU) / 48));
    return [at(i), at(i + 1)] as const;
  });

  // 점전하와 공
  const point = new THREE.Group();
  const ball = mesh(new THREE.SphereGeometry(1, 48, 32), skin);
  const balls = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) balls.push(V(x, y, z).normalize());
  point.add(charge(kit, 1, 0.2), ball);
  const pointArrows = field(balls.length, point);

  // 선전하와 원통(축은 x)
  const line = new THREE.Group();
  const wire = mesh(new THREE.CylinderGeometry(0.055, 0.055, 5, 20).rotateZ(Math.PI / 2), mat(P.north, { rough: 0.4, glow: 0.2 }));
  const tube = mesh(new THREE.CylinderGeometry(1, 1, LENGTH, 48, 1, true).rotateZ(Math.PI / 2), skin);
  const lids = [-1, 1].map((s) => { const g = new THREE.Group(); g.add(mesh(new THREE.CircleGeometry(1, 48).rotateY(Math.PI / 2), skin), struts(ring(1), 0.012, edge)); g.position.x = (s * LENGTH) / 2; return g; });
  line.add(wire, tube, ...lids);
  const spots = [-0.55, 0.55].flatMap((x) => Array.from({ length: 6 }, (_, i) => ({ x, a: (i * TAU) / 6 + 0.26 })));
  const lineArrows = field(spots.length, line);
  // 밑면에서는 전계가 면을 따라 누워 있다
  const flat = [-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => ({ x: (s * LENGTH) / 2, a: (i * TAU) / 4 + 0.8 })));
  const lineFlat = field(flat.length, line, P.muted, 0.016, 0.11);

  // 면전하와 원통(축은 y)
  const sheet = new THREE.Group();
  sheet.add(box(4.2, 0.04, 3, mat(P.north, { opacity: 0.4, rough: 0.6 }), [0, 0, 0], 0));
  const can = mesh(new THREE.CylinderGeometry(CAP, CAP, 1, 48, 1, true), skin);
  const caps = [-1, 1].map(() => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CircleGeometry(CAP, 48).rotateX(-Math.PI / 2), skin), struts(ring(CAP).map(([a, b]) => [V(a.y, 0, a.z), V(b.y, 0, b.z)] as const), 0.012, edge));
    return g;
  });
  sheet.add(can, ...caps);
  const seats = [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]];
  const sheetArrows = [-1, 1].flatMap((s) => { const list = field(seats.length, sheet); return list.map((a, i) => ({ a, s, seat: seats[i] })); });
  const sides = [0.3, 1.9, 3.5, 5.1].flatMap((angle) => [-1, 1].map((s) => ({ angle, s })));
  const sideArrows = field(sides.length, sheet, P.muted, 0.016, 0.11);

  const marks = { point: dim(kit, V(0, 0, 0), V(0, 0, 1), P.text), line: dim(kit, V(0, 0, 0), V(0, 0, 1), P.text), sheet: dim(kit, V(0, 0, 0), V(0, 1, 0), P.text) };
  point.add(marks.point); line.add(marks.line); sheet.add(marks.sheet);
  root.add(point, line, sheet);

  /** 치수선을 from 에서 dir 쪽으로 len 만큼 다시 놓는다 */
  const stretch = (g: THREE.Group, from: THREE.Vector3, dir: THREE.Vector3, len: number) => {
    const mid = from.clone().addScaledVector(dir, len / 2);
    (g.children as ReturnType<typeof kit.arrow>[]).forEach((a, i) => a.set3(mid, dir, (i ? 1 : -1) * len * 0.5));
  };
  const POINT_DIR = V(0.45, -0.55, 0.7).normalize();
  const LINE_DIR = V(0, -Math.cos(0.9), Math.sin(0.9));

  return {
    view: { az: 30, el: 18, dist: 10 },
    object: root,
    update(_, p) {
      point.visible = p.source === 'point';
      line.visible = p.source === 'line';
      sheet.visible = p.source === 'sheet';
      const r = p.r;
      const len = ARROW * (gauss(p.source, r).E / gauss(p.source, 1).E);
      if (p.source === 'point') {
        ball.scale.setScalar(r);
        pointArrows.forEach((a, i) => a.set3(balls[i].clone().multiplyScalar(r), balls[i], len));
        stretch(marks.point, V(0, 0, 0), POINT_DIR, r);
      } else if (p.source === 'line') {
        tube.scale.set(1, r, r);
        for (const l of lids) l.scale.set(1, r, r);
        lineArrows.forEach((a, i) => { const d = V(0, Math.cos(spots[i].a), Math.sin(spots[i].a)); a.set3(d.clone().multiplyScalar(r).setX(spots[i].x), d, len); });
        lineFlat.forEach((a, i) => { const d = V(0, Math.cos(flat[i].a), Math.sin(flat[i].a)); a.set3(d.clone().multiplyScalar(r * THIN_FROM).setX(flat[i].x), d, THIN); });
        stretch(marks.line, V(0, 0, 0), LINE_DIR, r);
      } else {
        can.scale.y = 2 * r;
        caps.forEach((c, i) => { c.position.y = (i ? 1 : -1) * r; });
        for (const { a, s, seat } of sheetArrows) a.set3([seat[0], s * r, seat[1]], [0, s, 0], 0.55);
        sideArrows.forEach((a, i) => { const { angle, s } = sides[i]; a.set3([CAP * Math.cos(angle), s * r * THIN_FROM, CAP * Math.sin(angle)], [0, s, 0], THIN); });
        stretch(marks.sheet, V(0, 0, 0), V(0, 1, 0), r);
      }
    },
    labels: [
      { text: '+Q', at: [-0.5, 0.4, 0], show: (p) => p.source === 'point' },
      { text: '+λ', at: [-1.9, 0.24, 0], show: (p) => p.source === 'line' },
      { text: '+σ', at: [-1.7, 0.1, 1.1], show: (p) => p.source === 'sheet' },
      { text: 'r', at: marks.point.children[0], off: [18, 8], show: (p) => p.source === 'point' },
      { text: 'r', at: marks.line.children[0], show: (p) => p.source === 'line' },
      { text: 'r', at: marks.sheet.children[0], show: (p) => p.source === 'sheet' },
    ],
  };
};
export default gaussSurfaces;

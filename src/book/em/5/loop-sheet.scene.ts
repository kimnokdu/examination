import { THREE, V } from '../../../stage/kit';
import { heads, trace } from '../../../stage/parts';
import type { SceneFactory } from '../../../stage/types';
import { loopPath, pathField } from './current.math';

export interface SheetParams { what: 'loop' | 'sheet'; dir: 1 | -1 }
const A = 1.2;

const loopSheet: SceneFactory<SheetParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const line = mat(P.b, { rough: 0.5, glow: 0.22 });
  const copper = mat(P.copper, { metal: 0.7, rough: 0.35 });
  const flow = mat(P.accent, { rough: 0.4, glow: 0.3 });

  const turn = loopPath(A, 48);
  const field = (p: THREE.Vector3, out: THREE.Vector3) => out.set(...pathField(1, turn, [p.x, p.y, p.z]));
  const lines: THREE.Vector3[][] = [];
  for (const start of [0.35, 0.68, 0.94]) {
    const up = trace(field, V(start, 0, 0), { step: 0.05, bound: 2.5, stop: (p) => p.y < 0 });
    const down = up.slice(1).map((p) => V(p.x, -p.y, p.z)).reverse();
    for (let k = 0; k < 6; k++) lines.push([...down, ...up].map((p) => p.clone().applyAxisAngle(V(0, 1, 0), (k * Math.PI) / 3)));
  }
  for (const l of lines) root.add(kit.tube(l, 0.013, line, false, 90));

  const around = loopPath(A).map((p) => V(...p));
  const loop = new THREE.Group();
  loop.add(kit.tube(around.slice(0, -1), 0.075, copper, true, 144));
  const sheet = new THREE.Group();
  const face = (color: string, y: number) => {
    const m = kit.mesh(new THREE.CylinderGeometry(A, A, 0.06, 72), mat(color, { rough: 0.5, opacity: 0.82 }));
    m.position.y = y;
    return m;
  };
  const ways = ([1, -1] as const).map((dir) => {
    const lineWay = new THREE.Group();
    for (const l of lines) lineWay.add(heads(dir > 0 ? l : [...l].reverse(), line, [0.28, 0.72], 0.15));
    lineWay.add(kit.arrow(P.text, 0.055, 0.26).set3([0, dir * 0.07, 0], [0, dir, 0], 1.1));
    const current = heads(dir > 0 ? around : [...around].reverse(), flow, [0.06, 0.31, 0.56, 0.81], 0.42);
    const disk = new THREE.Group();
    disk.add(face(P.north, dir * 0.03), face(P.south, -dir * 0.03));
    root.add(lineWay);
    loop.add(current);
    sheet.add(disk);
    return { dir, all: [lineWay, current, disk] };
  });
  root.add(loop, sheet);

  const tagM = new THREE.Object3D();
  const tagN = new THREE.Object3D();
  const tagS = new THREE.Object3D();
  root.add(tagM, tagN, tagS);
  return {
    view: { az: 24, el: 24, dist: 10.8 },
    object: root,
    labels: [
      { text: '전류 I', at: [-A * 0.5, 0, A * 0.87], color: '--flow', off: [-28, 20], show: (p) => p.what === 'loop' },
      { text: '모멘트 M', at: tagM, off: [44, 0] },
      { text: 'N 면', at: tagN, color: '--pole-n', off: [-30, 0], show: (p) => p.what === 'sheet' },
      { text: 'S 면', at: tagS, color: '--pole-s', off: [-30, 0], show: (p) => p.what === 'sheet' },
    ],
    update(_, p) {
      loop.visible = p.what === 'loop';
      sheet.visible = p.what === 'sheet';
      for (const w of ways) for (const g of w.all) g.visible = w.dir === p.dir;
      tagM.position.set(0, p.dir * 1.05, 0);
      tagN.position.set(-A, p.dir * 0.2, 0);
      tagS.position.set(-A, -p.dir * 0.2, 0);
    },
  };
};
export default loopSheet;

import { THREE, type Kit } from '../../../stage/kit';
import { box } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';

export interface CoreParams {
  type: 'core' | 'shell';
  /** 0 = 조립, 1 = 분해 */
  apart: number;
  /** 자속의 길을 보인다 */
  flux: boolean;
}

const DEG = Math.PI / 180;
const PLATES = 7;

/** 단상 변압기의 철심과 권선. y 가 다리 방향, z 가 앞 */
export default function coreWinding(k: Kit): Scene3D<CoreParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = k.laminated(P.steel, 10);
  const lv = k.mat(P.accent, { metal: 0.3, rough: 0.4 });
  const hv = k.mat(P.copper, { metal: 0.6, rough: 0.35 });
  const paper = k.mat(P.muted, { rough: 0.9, opacity: 0.45, side: THREE.DoubleSide });

  /** 얇은 판을 쌓은 철심. bars: [x, y, 폭, 높이] */
  const iron = (bars: [number, number, number, number][]) => {
    const group = new THREE.Group();
    const plates = Array.from({ length: PLATES }, () => {
      const plate = new THREE.Group();
      for (const [x, y, w, h] of bars) plate.add(box(w, h, 0.078, steel, [x, y, 0], 0));
      group.add(plate);
      return plate;
    });
    return { group, plates };
  };
  /** 감은 코일. 앞쪽 cut 도를 잘라 속이 보인다 */
  const winding = (radii: number[], wire: number, turns: number, m: THREE.Material, cut: number) => {
    const group = new THREE.Group();
    for (const r of radii) {
      const geo = new THREE.TorusGeometry(r, wire, 8, 64, (360 - cut) * DEG);
      if (cut > 0) geo.rotateZ((90 + cut / 2) * DEG);
      geo.rotateX(Math.PI / 2);
      for (let i = 0; i < turns; i++) { const t = new THREE.Mesh(geo, m); t.position.y = -0.85 + (1.7 * i) / (turns - 1); group.add(t); }
    }
    return group;
  };
  const tube = (r: number, cut: number) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.85, 48, 1, true, (cut / 2) * DEG, (360 - cut) * DEG), paper);
  const coilSet = (x: number, rl: number, rh: number) => {
    const parts = [winding([rl], 0.062, 13, lv, 0), tube((rl + rh) / 2, 130), winding([rh, rh + 0.1], 0.045, 19, hv, 90)];
    for (const o of parts) { o.position.x = x; g.add(o); }
    return parts;
  };

  const coreType = iron([[-1.05, 0, 0.6, 2.4], [1.05, 0, 0.6, 2.4], [0, 1.45, 2.7, 0.5], [0, -1.45, 2.7, 0.5]]);
  const shellType = iron([[0, 0, 0.8, 2.4], [-1.35, 0, 0.4, 2.4], [1.35, 0, 0.4, 2.4], [0, 1.45, 3.1, 0.5], [0, -1.45, 3.1, 0.5]]);
  g.add(coreType.group, shellType.group);
  const coreCoils = [coilSet(-1.05, 0.49, 0.72), coilSet(1.05, 0.49, 0.72)];
  const shellCoils = [coilSet(0, 0.56, 0.8)];

  /** 자속의 길: 철심 앞면에 그린 네모 고리와 도는 쪽을 가리키는 화살촉 */
  const flux = k.mat(P.b, { glow: 0.8 });
  const loop = (x0: number, x1: number, dir: 1 | -1) => {
    const o = new THREE.Group();
    const c: [number, number][] = [[x0, -1.45], [x0, 1.45], [x1, 1.45], [x1, -1.45]];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [c[i], c[(i + 1) % 4]];
      o.add(box(Math.abs(b[0] - a[0]) + 0.07, Math.abs(b[1] - a[1]) + 0.07, 0.04, flux, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], 0));
    }
    const head = (x: number, y: number, rz: number) => { const h = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.3, 16), flux); h.position.set(x, y, 0); h.rotation.z = rz; o.add(h); };
    head((x0 + x1) / 2, 1.45, -dir * (Math.PI / 2));
    head((x0 + x1) / 2, -1.45, dir * (Math.PI / 2));
    return o;
  };
  const coreLoop = loop(-1.05, 1.05, 1);
  // 외철형: 가운데 다리에서 올라간 자속이 양쪽으로 갈라져 내려온다
  const shellLoops = new THREE.Group();
  shellLoops.add(loop(-1.35, -0.12, -1), loop(0.12, 1.35, 1));
  g.add(coreLoop, shellLoops);

  return {
    view: { az: 24, el: 17, dist: 11.5 },
    object: g,
    update(_t, p) {
      const shell = p.type === 'shell';
      coreType.group.visible = !shell;
      shellType.group.visible = shell;
      for (const c of [coreType, shellType]) c.plates.forEach((plate, i) => { plate.position.z = (i - (PLATES - 1) / 2) * (0.082 + 0.09 * p.apart); });
      const place = (sets: THREE.Object3D[][], on: boolean) => {
        for (const set of sets) set.forEach((o, i) => { o.visible = on && !p.flux; o.position.z = p.apart * (1.5 + 1.25 * i); });
      };
      place(coreCoils, !shell);
      place(shellCoils, shell);
      coreLoop.visible = p.flux && !shell;
      shellLoops.visible = p.flux && shell;
      coreLoop.position.z = shellLoops.position.z = 0.33 + p.apart * 0.45;
    },
  };
}

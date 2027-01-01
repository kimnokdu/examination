import { THREE, V, type Kit } from '../../../stage/kit';
import { box, sagging, struts, tower, turned } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { ARM, DROP, END, FOOT, half, HUNG, STUB, TOWER, VIEWS, type OverheadParams } from './overhead.math';
import { span } from './span.math';

const DISCS = 4;
const PITCH = 0.1;

/** 선로는 z, 완금은 그와 직각인 x 로 뻗는다 */
export default function overhead(k: Kit): Scene3D<OverheadParams> {
  const g = new THREE.Group();
  const { P } = k;
  const steel = k.mat(P.steel, { metal: 0.3, rough: 0.5 });
  const fitting = k.mat(P.text, { rough: 0.5 });
  const glaze = k.mat(P.paint, { rough: 0.3 });
  const named = <T extends THREE.Object3D>(name: string, o: T) => { o.name = name; g.add(o); return o; };

  const bars: [THREE.Vector3, THREE.Vector3][] = [];
  const caps: [THREE.Vector3, THREE.Vector3][] = [];
  const links: [THREE.Vector3, THREE.Vector3][] = [];
  for (const z of [-END, END]) {
    const pole = named('철탑', tower({ ...TOWER, arms: [] }, steel, 0.018));
    pole.position.set(0, FOOT, z);
    for (const { side, y } of HUNG) {
      // 완금: 몸통의 네 모서리에서 한 점으로 모이는 뿔
      const tip = V(side * ARM, FOOT + y, z);
      for (const [low, s] of [[0, -1], [0, 1], [0.3, -1], [0.3, 1]] as const) bars.push([V(side * half(y - low), FOOT + y - low, z + s * half(y - low)), tip]);
      // 애자련: 접시마다 쇠 캡을 씌우고 아래 접시에 잇는다
      for (let i = 0; i < DISCS; i++) {
        const at = tip.clone().add(V(0, -0.13 - i * PITCH, 0));
        const disc = named('애자련', turned([[0, -0.012], [0.035, -0.012], [0.1, -0.034], [0.108, -0.022], [0.04, 0.016], [0, 0.016]], glaze, 28));
        disc.position.copy(at);
        caps.push([at.clone().add(V(0, 0.01, 0)), at.clone().add(V(0, 0.05, 0))]);
      }
      links.push([tip, tip.clone().add(V(0, -DROP + 0.03, 0))]);
      // 클램프: 전선을 아래에서 받치는 배 모양 받침과 위에서 누르는 덮개
      const clamp = new THREE.Group();
      clamp.add(box(0.075, 0.03, 0.26, fitting, [0, -0.034, 0], 0.012), box(0.07, 0.028, 0.13, fitting, [0, 0.034, 0], 0.012), box(0.016, 0.1, 0.05, fitting, [0.034, 0.01, 0], 0.004), box(0.016, 0.1, 0.05, fitting, [-0.034, 0.01, 0], 0.004));
      clamp.position.copy(tip).add(V(0, -DROP, 0));
      named('클램프', clamp);
    }
  }
  named('완금', struts(bars, 0.02, steel, 6));
  named('애자련', struts(caps, 0.036, steel, 16));
  named('애자련', struts(links, 0.014, fitting, 8));

  /** 두 탑 사이는 처지고, 탑 너머로는 다음 경간의 첫머리만 남긴다 */
  const line = (x: number, y: number, color: string, T: number, r: number) => {
    const sag = span(200, T).D * 0.08;
    const tail = (s: number) => Array.from({ length: 7 }, (_, i) => { const d = (STUB * i) / 6; return V(x, y - 4 * sag * (d / (2 * END)) * (1 - d / (2 * END)), s * (END + d)); });
    return k.tube([...tail(-1).slice(1).reverse(), ...sagging(V(x, y, -END), V(x, y, END), sag), ...tail(1).slice(1)], r, k.mat(color));
  };
  const color = { a: P.a, b: P.b, c: P.c };
  for (const { name, side, y } of HUNG) named('전선', line(side * ARM, FOOT + y - DROP, color[name], 15000, 0.026));
  const earth = named('가공지선', line(0, FOOT + TOWER.h, P.accent, 24000, 0.02));

  const a = HUNG[0];
  const tipY = FOOT + a.y;
  const whole = (p: OverheadParams) => p.mode !== 2;
  const close = (p: OverheadParams) => p.mode === 2;
  const labels: Label<OverheadParams>[] = [
    { text: '가공지선', at: [0, 1.4, 0], off: [0, -16], color: '--accent', show: (p) => p.mode === 0 },
    { text: '철탑', at: [-0.3, -1.3, END], off: [-24, 4], show: whole },
    { text: '완금', at: [-0.72, FOOT + HUNG[1].y - 0.03, END], off: [-20, -14], show: whole },
    { text: '애자련', at: [ARM, tipY - 0.28, END], off: [34, -4], show: whole },
    ...HUNG.map(({ name, side, y }): Label<OverheadParams> => ({ text: `${name}상`, at: [side * ARM, FOOT + y - DROP - 0.32, 0], off: [0, 14], color: `--ph-${name}`, show: whole })),
    { text: '완금', at: [0.62, tipY - 0.01, END], off: [0, -18], show: close },
    { text: '애자련', at: [ARM, tipY - 0.28, END], off: [44, 0], show: close },
    { text: '클램프', at: [ARM, tipY - DROP - 0.036, END + 0.06], off: [26, 24], show: close },
    { text: 'a상 전선', at: [ARM, tipY - DROP - 0.1, END + 0.4], off: [-10, 24], color: '--ph-a', show: close },
  ];
  return {
    object: g,
    view: VIEWS[0],
    labels,
    update(_, p) {
      earth.visible = p.mode !== 1;
    },
  };
}

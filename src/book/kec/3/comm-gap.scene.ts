import { THREE, V, type Kit } from '../../../stage/kit';
import { box, dim } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { gap, type Power } from './comm.math';

export interface CommGapParams {
  power: Power;
  eased: boolean;
}

/** 1 m 의 길이. 간격만 이 비율이고 전주와 완금의 크기는 그림의 값이다 */
const S = 1.7;
/** 전력선의 높이 */
const TOP = 3.3;
const LEN = 3.6;

export default function commGap(k: Kit): Scene3D<CommGapParams> {
  const { P } = k;
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 4.0, 20), k.mat(P.iron, { rough: 0.9, metal: 0 }));
  pole.position.set(0, 2.0, -0.18);
  g.add(pole);
  g.add(box(6, 0.04, 2.4, k.mat(P.muted, { opacity: 0.18 }), [0, -0.02, 0], 0));
  const steel = k.mat(P.steel, { metal: 0.7, rough: 0.4 });
  // 전력선: 완금에 걸친다
  const arm = box(0.1, 0.09, 0.9, steel, [0, TOP - 0.1, 0.1], 0);
  const bare = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, LEN, 10).rotateZ(Math.PI / 2), k.mat(P.copper, { metal: 0.7, rough: 0.35 }));
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, LEN, 16).rotateZ(Math.PI / 2), k.mat('#646c76', { metal: 0, rough: 0.8 }));
  for (const w of [bare, cable]) w.position.set(0, TOP, 0.35);
  g.add(arm, bare, cable);
  // 통신선은 조가선에 매단다
  const messenger = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, LEN, 8).rotateZ(Math.PI / 2), steel);
  const comm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, LEN, 12).rotateZ(Math.PI / 2), k.mat(P.text, { metal: 0, rough: 0.7 }));
  const hooks = [-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((x) => {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 20).rotateY(Math.PI / 2), steel);
    h.position.x = x;
    return h;
  });
  const clamp = box(0.08, 0.06, 0.55, steel, [0, 0, 0.1], 0);
  g.add(messenger, comm, clamp, ...hooks);

  // 치수선은 선의 끝 가까이에 세우고, 두 선의 높이에서 짧은 표시를 뽑는다
  const AT = 1.2;
  const marks = [0, 1].map(() => box(0.28, 0.015, 0.015, k.mat(P.accent), [AT, 0, 0.35], 0));
  g.add(...marks);
  let line = dim(k, V(AT, TOP - 1, 0.35), V(AT, TOP, 0.35));
  let drawn = 1;
  g.add(line);

  const powerAt = new THREE.Object3D();
  const commAt = new THREE.Object3D();
  const valueAt = new THREE.Object3D();
  powerAt.position.set(-1.1, TOP + 0.25, 0.35);
  g.add(powerAt, commAt, valueAt);
  const NAMES: Record<Power, [string, string]> = {
    low: ['저압 전선', '저압 절연전선·케이블'],
    neutral: ['다중접지 중성선', '다중접지 중성선'],
    high: ['고압 전선', '고압 케이블'],
    extra: ['특고압 전선', '특고압 케이블'],
    multi: ['다중접지 특고압', '특고압 케이블'],
  };
  const isCable = (p: CommGapParams) => p.eased && p.power !== 'neutral';

  return {
    view: { az: 28, el: 8, dist: 9.5, target: [0, 2.35, 0] },
    object: g,
    update(_t, p) {
      const d = gap(p.power, p.eased);
      const y = TOP - d * S;
      bare.visible = !isCable(p);
      cable.visible = isCable(p);
      comm.position.set(0, y, 0.35);
      messenger.position.set(0, y + 0.075, 0.35);
      for (const h of hooks) { h.position.y = y + 0.028; h.position.z = 0.35; }
      clamp.position.y = y + 0.075;
      marks[0].position.y = TOP;
      marks[1].position.y = y;
      if (drawn !== d) {
        g.remove(line);
        line = dim(k, V(AT, y, 0.35), V(AT, TOP, 0.35));
        g.add(line);
        drawn = d;
      }
      commAt.position.set(-1.1, y - 0.25, 0.35);
      valueAt.position.set(AT + 0.35, (TOP + y) / 2, 0.35);
    },
    labels: [
      { text: (_t, p) => NAMES[p.power][p.eased ? 1 : 0], at: powerAt },
      { text: '통신선', at: commAt },
      { text: (_t, p) => `${gap(p.power, p.eased)} m`, at: valueAt },
    ],
  };
}

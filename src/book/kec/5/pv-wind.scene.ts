import { THREE, V, type Kit } from '../../../stage/kit';
import { box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';

export interface PvWindParams { part: 'all' | 'array' | 'path' | 'turbine' | 'bolt' }

export default function pvWind(k: Kit): Scene3D<PvWindParams> {
  const { P } = k;
  const g = new THREE.Group();
  g.add(box(8.4, 0.04, 4, k.mat(P.muted, { opacity: 0.35 }), [0, -0.02, 0], 0));
  const steel = k.mat(P.steel, { metal: 0.5, rough: 0.45 });
  const panel = k.mat(P.paint, { rough: 0.25, metal: 0.3 });
  const frame = k.mat(P.alu, { rough: 0.4, metal: 0.4 });
  const dark = k.mat(P.iron, { rough: 0.6 });

  // 태양광 어레이: 모듈 3 × 2 를 앞이 낮게 기울인다
  const AX = -2.2;
  const TILT = (30 * Math.PI) / 180;
  const table = new THREE.Group();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const m = new THREE.Group();
    m.add(box(0.72, 0.04, 0.6, frame), box(0.66, 0.05, 0.54, panel, [0, 0.008, 0], 0));
    m.add(box(0.01, 0.052, 0.52, frame, [0, 0.01, 0], 0), box(0.64, 0.052, 0.01, frame, [0, 0.01, 0], 0));
    m.position.set((i - 1) * 0.76, 0, (j - 0.5) * 0.64);
    table.add(m);
  }
  table.position.set(AX, 0.85, -0.2);
  table.rotation.x = TILT;
  g.add(table);
  const legs: [THREE.Vector3, THREE.Vector3][] = [];
  for (const dx of [-0.95, 0.95]) {
    const at = (dz: number) => V(AX + dx, 0.85 - dz * Math.sin(TILT) - 0.06, -0.2 + dz * Math.cos(TILT));
    const a = at(0.45), b = at(-0.45);
    legs.push([V(a.x, 0, a.z), a], [V(b.x, 0, b.z), b], [at(0.55), at(-0.55)]);
  }
  g.add(struts(legs, 0.035, steel));
  // 접속함, 어레이 출력 개폐기, 인버터와 배선
  const jb = box(0.32, 0.28, 0.16, k.mat(P.alu, { rough: 0.6 }), [-1.35, 0.42, 0.65]);
  const sw = box(0.26, 0.34, 0.16, k.mat(P.accent, { rough: 0.5 }), [-0.75, 0.42, 0.8]);
  const inv = box(0.46, 0.6, 0.3, steel, [-0.05, 0.36, 0.85]);
  g.add(jb, sw, inv);
  g.add(struts([[V(-1.35, 0, 0.65), V(-1.35, 0.28, 0.65)], [V(-0.75, 0, 0.8), V(-0.75, 0.25, 0.8)]], 0.025, steel));
  const wire = k.mat(P.copper, { metal: 0.6, rough: 0.35 });
  const path = [V(-1.9, 0.6, 0.15), V(-1.55, 0.34, 0.6), V(-1.35, 0.4, 0.65)];
  g.add(k.tube(path, 0.022, wire), k.tube([V(-1.2, 0.42, 0.68), V(-0.98, 0.34, 0.76), V(-0.86, 0.42, 0.8)], 0.022, wire), k.tube([V(-0.62, 0.42, 0.82), V(-0.45, 0.34, 0.85), V(-0.28, 0.4, 0.85)], 0.022, wire));

  // 풍력터빈
  const TX = 2.1;
  const HUB = 3.0;
  g.add(box(1.1, 0.16, 1.1, k.mat(P.alu, { rough: 0.9, metal: 0 }), [TX, 0.08, 0], 0.02));
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.17, HUB - 0.2, 24), k.mat(P.alu, { rough: 0.5, opacity: 0.85 }));
  tower.position.set(TX, 0.16 + (HUB - 0.2) / 2, 0);
  g.add(tower);
  const base = box(0.16, 0.24, 0.1, k.mat(P.accent, { rough: 0.5 }), [TX, 0.4, 0.2]);
  g.add(base);
  const nacelle = box(0.36, 0.34, 0.8, k.mat(P.alu, { rough: 0.4, opacity: 0.7 }), [TX, HUB, -0.1], 0.09);
  g.add(nacelle);
  g.add(box(0.2, 0.2, 0.3, k.mat(P.copper, { metal: 0.6 }), [TX, HUB, -0.18], 0.03));
  const rotor = new THREE.Group();
  rotor.position.set(TX, HUB, 0.44);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), frame);
  rotor.add(hub);
  const tip = k.mat(P.accent, { glow: 0.3 });
  const tips: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.1, 1.3, 12), k.mat(P.alu, { rough: 0.35 }));
    blade.scale.z = 0.35;
    blade.position.y = 0.75;
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), tip);
    end.position.y = 1.4;
    tips.push(end);
    b.add(blade, end);
    b.rotation.z = (i * 2 * Math.PI) / 3;
    rotor.add(b);
  }
  // 이름표는 날개와 함께 돈다
  const bladeTag = new THREE.Object3D();
  bladeTag.position.set(0, 0.95, 0);
  rotor.children[1].add(bladeTag);
  g.add(rotor);
  // 피뢰침과 풍향·풍속계, 인하도선, 접지
  const rodTop = V(TX, HUB + 0.75, -0.4);
  g.add(struts([[V(TX, HUB + 0.17, -0.4), rodTop]], 0.018, steel));
  g.add(struts([[V(TX, HUB + 0.17, -0.18), V(TX, HUB + 0.42, -0.18)]], 0.012, dark), box(0.14, 0.05, 0.05, dark, [TX, HUB + 0.44, -0.18], 0.01));
  const green = k.mat('#1f9d55', { rough: 0.5 });
  const down = new THREE.Group();
  down.add(struts([[V(TX, HUB + 0.2, -0.4), V(TX - 0.02, HUB - 0.2, -0.16)], [V(TX - 0.13, HUB - 0.2, -0.0), V(TX - 0.21, 0.16, 0)], [V(TX - 0.21, 0.16, 0), V(TX - 0.65, 0.04, 0.3)]], 0.028, green));
  down.add(struts([[V(TX - 0.75, 0.03, -0.65), V(TX + 0.75, 0.03, -0.65)], [V(TX - 0.75, 0.03, 0.65), V(TX + 0.75, 0.03, 0.65)], [V(TX - 0.75, 0.03, -0.65), V(TX - 0.75, 0.03, 0.65)], [V(TX + 0.75, 0.03, -0.65), V(TX + 0.75, 0.03, 0.65)]], 0.022, green));
  g.add(down);

  const tag = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
  const on = (...parts: PvWindParams['part'][]) => (p: PvWindParams) => parts.includes(p.part);
  return {
    view: { az: 14, el: 14, dist: 13.5, target: [0.1, 1.2, 0] },
    object: g,
    update(t, p) {
      rotor.rotation.z = -(t / 8) * Math.PI * 2;
      down.visible = p.part === 'bolt';
      for (const m of tips) m.visible = p.part === 'bolt';
    },
    labels: [
      { text: '태양광 어레이', at: tag(AX, 1.25, -0.4), off: [0, -14], show: on('all') },
      { text: '풍력터빈', at: tag(TX - 0.1, 0.9, 0), off: [-36, 0], show: on('all') },
      { text: '모듈', at: tag(AX - 0.76, 1.1, -0.45), off: [-8, -14], show: on('array') },
      { text: '지지물', at: tag(AX - 0.95, 0.3, 0.2), off: [-28, 8], show: on('array') },
      { text: '접속함', at: jb, off: [-4, 26], show: on('path') },
      { text: '어레이 출력 개폐기', at: sw, off: [0, -34], color: '--accent', show: on('path') },
      { text: '인버터', at: inv, off: [10, 40], show: on('path') },
      { text: '날개', at: bladeTag, off: [20, 0], show: on('turbine') },
      { text: '나셀', at: tag(TX, HUB, -0.45), off: [-30, -6], show: on('turbine') },
      { text: '타워', at: tag(TX, 1.25, 0), off: [28, 0], show: on('turbine') },
      { text: '기초', at: tag(TX + 0.5, 0.1, 0.5), off: [20, 14], show: on('turbine') },
      { text: '개폐장치', at: base, off: [-44, 0], color: '--accent', show: on('turbine') },
      { text: '피뢰침', at: [rodTop.x, rodTop.y, rodTop.z], off: [32, -6], show: on('bolt') },
      { text: '수뢰부', at: tips[1], off: [0, 18], color: '--accent', show: on('bolt') },
      { text: '인하도선', at: tag(TX - 0.18, 1.3, 0), off: [-38, 0], show: on('bolt') },
      { text: '접지', at: tag(TX + 0.75, 0.03, 0.65), off: [14, 12], show: on('bolt') },
    ],
  };
}

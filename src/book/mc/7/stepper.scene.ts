import { arcPoints, extrude, ringShape, rod, THREE, V, type Kit } from '../../../stage/kit';
import type { Label, Scene3D } from '../../../stage/types';
import { AXES, stepper, TEETH, type Drive } from './stepper.math';

export interface StepperParams { drive: Drive; back: boolean }
const L = 1.1;
const RAD = Math.PI / 180;

/** 가변 자기저항형 스테핑모터. 축은 z */
export default function stepperScene(k: Kit): Scene3D<StepperParams> {
  const { P } = k;
  const g = new THREE.Group();
  const steel = k.mat(P.steel, { metal: 0.4, rough: 0.55 });
  const lam = k.laminated(P.steel, 20);
  g.add(new THREE.Mesh(extrude(ringShape(1.72, 2.0), L), [steel, lam]));
  const colors = [P.a, P.b, P.c];
  const lit: THREE.Mesh[][] = [[], [], []];
  const on = colors.map((c) => k.mat(c, { rough: 0.35, metal: 0.1, glow: 0.45 }));
  const offM = k.mat(P.muted, { rough: 0.7, metal: 0.1, opacity: 0.75 });
  for (let i = 0; i < 6; i++) {
    const pole = new THREE.Group();
    const post = k.mesh(new THREE.BoxGeometry(0.72, 0.7, L), steel); post.position.x = 1.41;
    pole.add(post);
    // 코일: 기둥을 감은 네모 고리 세 겹
    for (const r of [1.22, 1.36, 1.5]) {
      const [h, d] = [0.42, L / 2 + 0.09];
      const c = k.tube([V(r, h, d), V(r, 0, d + 0.03), V(r, -h, d), V(r, -h, 0), V(r, -h, -d), V(r, 0, -d - 0.03), V(r, h, -d), V(r, h, 0)], 0.065, offM, true, 60);
      lit[i % 3].push(c); pole.add(c);
    }
    pole.rotation.z = i * 60 * RAD;
    g.add(pole);
  }
  const rotor = new THREE.Group();
  const iron = k.mat(P.iron, { metal: 0.4, rough: 0.55 });
  // 톱니 네 개와 몸통을 한 모양으로 깎는다
  const [half, tip] = [0.33, Math.asin(0.33)];
  const outline = Array.from({ length: TEETH }, (_, i) => {
    const turn = (v: THREE.Vector2) => v.rotateAround(new THREE.Vector2(), (i * Math.PI) / 2);
    return [turn(new THREE.Vector2(0.5, -half)), ...arcPoints(1, -tip, tip).map(turn), turn(new THREE.Vector2(0.5, half))];
  }).flat();
  rotor.add(new THREE.Mesh(extrude(new THREE.Shape(outline), L), [iron, k.laminated(P.iron, 20)]));
  rotor.add(k.mesh(rod(0.18, L + 1.1), k.mat(P.steel, { metal: 0.9, rough: 0.25 })));
  const mark = k.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24).rotateX(Math.PI / 2), k.mat(P.accent, { glow: 0.5 }));
  // B상을 켜면 B극으로 끌려가는 톱니(맨 위)에 찍는다
  mark.position.set(0, 0.8, L / 2 + 0.02);
  rotor.add(mark);
  g.add(rotor);
  const labels: Label<StepperParams>[] = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = AXES[i % 3] * RAD + (i >= 3 ? Math.PI : 0);
    return { text: 'ABC'[i % 3], at: [Math.cos(a) * 2.38, Math.sin(a) * 2.38, 0] as [number, number, number], color: `--ph-${'abc'[i % 3]}` };
  });
  return {
    view: { az: 18, el: 12, dist: 10.2 }, object: g, labels,
    update(t, p) {
      const s = stepper(t, p.drive, p.back);
      rotor.rotation.z = s.angle * RAD;
      lit.forEach((list, i) => list.forEach((m) => { m.material = s.on.includes(i) ? on[i] : offM; }));
    },
  };
}

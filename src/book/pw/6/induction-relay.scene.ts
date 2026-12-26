import { arcPoints, extrude, ringShape, rod, THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { closed, driveSense, EDDY, fluxAmp, fluxLen, forceLen, FULL_TRAVEL, poleFlux, POLES, travel } from './relay.math';

export interface RelayParams { m: number; lever: number; inside?: boolean }
const D = Math.PI / 180;
/** 원판의 반지름과 두 자극의 자리([x, z]). 앞(+z)이 전자석, 뒤가 제동자석 */
const R = 1.55;
const { plain: PLAIN, shaded: SHADED } = POLES;
const SENSE = driveSense(PLAIN, SHADED);
/** 고정 접점의 자리(위에서 볼 때 반시계가 +, 오른쪽이 0°) */
const CONTACT = 20;
const ARM = 1.05;
const ARM_Y = 0.95;

export default function inductionRelay(k: Kit): Scene3D<RelayParams> {
  const { P } = k;
  const g = new THREE.Group();
  const at = (r: number, a: number, y = 0) => V(r * Math.cos(a), y, -r * Math.sin(a));
  const steel = k.mat(P.steel, { metal: 0.7, rough: 0.35 });
  const iron = k.mat(P.iron, { metal: 0.55, rough: 0.5 });
  const copper = k.mat(P.copper, { metal: 0.8, rough: 0.3 });

  // 원판과 축. 원판의 눈금이 도는 것을 보인다
  const rotor = new THREE.Group();
  const plate = new THREE.Mesh(extrude(ringShape(0.06, R), 0.05), k.mat(P.alu, { metal: 0.6, rough: 0.35 }));
  plate.rotation.x = Math.PI / 2;
  rotor.add(plate);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const s = k.mesh(new THREE.BoxGeometry(i ? 0.2 : 0.55, 0.012, i ? 0.035 : 0.09), k.mat(P.text, { rough: 0.9 }));
    s.position.copy(at(i ? 0.62 : 0.5, a, 0.033));
    s.rotation.y = a;
    rotor.add(s);
  }
  const shaft = k.mesh(rod(0.05, 2.3, 20), steel);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.y = 0.3;
  rotor.add(shaft);
  // 가동 접점: 축에 붙은 팔
  const armBar = box(ARM, 0.06, 0.07, steel, [ARM / 2, ARM_Y, 0], 0.01);
  const movingTip = k.mesh(new THREE.SphereGeometry(0.09, 16, 12), k.mat(P.copper, { metal: 0.8, rough: 0.25 }));
  movingTip.position.set(ARM, ARM_Y, 0);
  const arm = new THREE.Group();
  arm.add(armBar, movingTip);
  g.add(rotor, arm);

  // 고정 접점: 팔이 닿는 쪽 바로 앞에 둔다
  const stopAt = CONTACT * D + (SENSE * 0.15) / ARM;
  const post = k.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 12), iron);
  post.position.copy(at(ARM + 0.62, stopAt, 0.48));
  const bridge = k.mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), iron);
  bridge.position.copy(at(ARM + 0.33, stopAt, ARM_Y));
  bridge.rotation.y = stopAt;
  const offMat = k.mat(P.copper, { metal: 0.8, rough: 0.25 });
  const onMat = k.mat(P.text, { glow: 0.9 });
  const fixedTip = k.mesh(new THREE.BoxGeometry(0.1, 0.2, 0.1), offMat);
  fixedTip.position.copy(at(ARM, stopAt, ARM_Y));
  fixedTip.rotation.y = stopAt;
  g.add(post, bridge, fixedTip);

  // 되돌림 스프링(태엽)과 위 받침
  const spiral = Array.from({ length: 91 }, (_, i) => { const u = i / 90; return at(0.07 + 0.3 * u, u * 3 * 2 * Math.PI, 1.36); });
  g.add(k.tube(spiral, 0.018, k.mat(P.paint, { metal: 0.4, rough: 0.4 }), false, 220));
  g.add(box(0.05, 0.05, 0.3, iron, [0.37, 1.36, 0.15], 0), box(0.22, 0.1, 0.22, iron, [0, 1.5, 0], 0.02));

  // 전자석: 원판 가장자리를 위아래로 낀 ㄷ자 철심. 자속을 볼 때는 비쳐 보이게 한다
  const Z = PLAIN[1];
  const back = R + 0.55;
  const core: THREE.Mesh[] = [box(0.9, 1.8, 0.26, iron, [0, 0, back], 0.02)];
  for (const s of [1, -1]) {
    core.push(box(0.9, 0.22, back - Z - 0.1, iron, [0, s * 0.79, (back + Z + 0.1) / 2 - 0.02], 0.02));
    for (const x of [PLAIN[0], SHADED[0]]) core.push(box(0.36, 0.25, 0.36, iron, [x, s * 0.56, Z], 0.015));
  }
  g.add(...core);
  const clear = k.mat(P.iron, { opacity: 0.12, rough: 0.8 });
  // 셰이딩 코일: 한쪽 자극만 두른 구리 고리(위아래)
  for (const s of [1, -1]) {
    const y = s * 0.53;
    const [x0, x1, z0, z1] = [SHADED[0] - 0.2, SHADED[0] + 0.2, Z - 0.2, Z + 0.2];
    g.add(k.tube([V(x0, y, z0), V(x1, y, z0), V(x1, y, z1), V(x0, y, z1)], 0.04, copper, true, 80));
  }
  // 전류 코일: 뒷다리에 감았다
  const turns = Array.from({ length: 9 * 24 + 1 }, (_, i) => {
    const a = (i / 24) * 2 * Math.PI + Math.PI;
    return V(0.6 * Math.cos(a), -0.45 + (0.9 * i) / (9 * 24), back + 0.27 * Math.sin(a));
  });
  const coil = k.tube(turns, 0.042, copper, false, 9 * 36);
  const clearCoil = k.mat(P.copper, { opacity: 0.14 });
  g.add(coil);
  // 탭 판
  g.add(box(0.7, 0.22, 0.08, k.mat(P.paint, { rough: 0.6 }), [0, -1.15, back + 0.2], 0.02));
  for (let i = 0; i < 4; i++) { const pin = k.mesh(rod(0.04, 0.1, 12), i === 1 ? k.mat(P.text, { glow: 0.4 }) : steel); pin.position.set(-0.24 + 0.16 * i, -1.15, back + 0.27); g.add(pin); }
  // 코일로 들어가는 두 선과 그 속의 전류
  const leads = [
    [V(-1.75, -1.35, back + 0.25), V(-1.15, -1.0, back + 0.15), V(-0.95, -0.45, back), V(-0.6, -0.45, back)],
    [V(-1.75, -1.35, back - 0.3), V(-1.35, -0.6, back - 0.2), V(-1.1, 0.45, back), V(-0.6, 0.45, back)],
  ];
  const flows = leads.map((pts) => {
    g.add(k.tube(pts, 0.03, copper, false, 60));
    const b = new Beads(pts, k.mat(P.accent, { glow: 0.5 }), { n: 6, r: 0.065 });
    g.add(b);
    return b;
  });

  // 두 자극 사이의 자속
  const flux = [PLAIN, SHADED].map(([x, z]) => { const a = k.arrow(P.b, 0.07, 0.2); g.add(a); return { x, z, a }; });

  // 맴돌이 전류(원판 위의 고리)와 원판이 받는 힘
  const eddyMat = k.mat(P.accent, { glow: 0.45 });
  const eddy = new THREE.Group();
  for (const side of [-1, 1]) {
    const [cx, cz] = side < 0 ? PLAIN : SHADED;
    const pts = arcPoints(1, 0, 2 * Math.PI, 0.2).slice(0, -1).map((p) => V(cx + EDDY.rx * p.x, 0.045, cz + EDDY.rz * p.y));
    eddy.add(k.tube(pts, 0.022, eddyMat, true, 90));
  }
  g.add(eddy);
  const push = k.arrow(P.force, 0.05, 0.22);
  g.add(push);

  // 제동자석: 팔이 지나지 않는 뒤 오른쪽에서 원판을 낀 영구자석
  const brake = new THREE.Group();
  brake.add(box(0.5, 0.3, 0.42, k.mat(P.north, { rough: 0.4 }), [0, 0.25, -1.2]), box(0.5, 0.3, 0.42, k.mat(P.south, { rough: 0.4 }), [0, -0.25, -1.2]));
  brake.add(box(0.5, 0.3, 0.55, iron, [0, 0.25, -1.68]), box(0.5, 0.3, 0.55, iron, [0, -0.25, -1.68]), box(0.5, 0.8, 0.22, iron, [0, 0, -2.04]));
  brake.rotation.y = -22 * D;
  g.add(brake);
  // 축받이와 바닥
  const foot = turned([[0.02, -1.0], [0.3, -1.0], [0.16, -0.88], [0.08, -0.82]], iron, 32);
  g.add(foot);

  const tagArm = new THREE.Object3D(); tagArm.position.set(ARM, ARM_Y, 0); arm.add(tagArm);
  return {
    view: { az: 28, el: 36, dist: 10.2, target: [0, -0.15, 0.2] },
    object: g,
    labels: [
      { text: '전류 코일', at: [0, -0.5, back + 0.3], off: [-34, 4], facing: [0, 0, 1] },
      { text: '셰이딩 코일', at: [SHADED[0] + 0.2, 0.53, Z], off: [34, -14], facing: [0, 0, 1], show: (p) => !!p.inside },
      { text: '제동자석', at: at(1.75, 68 * D, 0.42).toArray(), off: [8, -14] },
      { text: '원판', at: at(R - 0.12, 200 * D).toArray(), off: [-10, 6] },
      { text: '스프링', at: [0, 1.55, 0], off: [0, -12] },
      { text: '고정 접점', at: at(ARM + 0.62, stopAt, ARM_Y).toArray(), off: [18, -4] },
      { text: '가동 접점', at: tagArm, off: [-38, -4], show: (p) => p.lever > 2.5 },
      { text: '탭', at: [0.36, -1.08, back + 0.2], off: [24, -8], facing: [0, 0, 1] },
    ],
    update(t, p) {
      for (const m of core) m.material = p.inside ? clear : iron;
      coil.material = p.inside ? clearCoil : copper;
      // 원판은 고정 접점에서 travel 만큼 물러난 자리에서 출발한다
      const full = (FULL_TRAVEL * p.lever) / 10;
      const turned = travel(t, p.m, p.lever);
      const angle = (CONTACT - SENSE * (full - turned)) * D;
      arm.rotation.y = angle;
      rotor.rotation.y = angle;
      fixedTip.material = closed(t, p.m, p.lever) ? onMat : offMat;
      // 교류는 1초에 한 번으로 느리게 보인다
      const w = 2 * Math.PI * t;
      const phase = poleFlux(w);
      const amp = fluxAmp(p.m);
      flux.forEach((f, i) => {
        const len = (i === 0 ? phase.plain : phase.shaded) * fluxLen(p.m);
        f.a.set3([f.x, len >= 0 ? 0.42 : -0.42, f.z], [0, -1, 0], len);
      });
      const current = Math.sin(w) * 0.05 * Math.min(p.m, 6) / 3;
      flows[0].move(current);
      flows[1].move(-current);
      eddy.scale.set(1, 1, 1);
      eddy.visible = amp > 0.05;
      // 화살표는 이동자계가 가는 쪽. 길이는 전자력(전류의 제곱, 포화 위에서는 일정)에 비례
      const len = forceLen(p.m);
      push.set3([(-SENSE * len) / 2, 0.09, 0.72], [SENSE, 0, 0], len);
    },
  };
}

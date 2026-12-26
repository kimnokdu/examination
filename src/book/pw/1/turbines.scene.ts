import { extrude, ringShape, rod, THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, grid, turned } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { bead, pipe, spiral, water } from './parts/plant';

export type TurbineKind = 'pelton' | 'francis' | 'kaplan';
export interface TurbineParams { kind: TurbineKind }

const TAU = Math.PI * 2;
/** 버킷의 가운데가 도는 반지름 */
const RB = 1.15;
/** 케이싱의 반지름과 입구의 굵기 */
const RC = 1.75;
const R0 = 0.32;

/** 세로축 둘레의 자리. θ 가 커지는 쪽이 러너가 도는 쪽(위에서 보아 반시계) */
const cyl = (r: number, th: number, y: number) => V(r * Math.sin(th), y, r * Math.cos(th));

/** (u, v) 로 적은 곡면. 양쪽에서 보인다 */
function sheet(point: (u: number, v: number) => THREE.Vector3, material: THREE.Material, n = 10): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(1, 1, n, n);
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) { const p = point(uv.getX(i), uv.getY(i)); pos.setXYZ(i, p.x, p.y, p.z); }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

/** 도는 쪽을 가리키는 굽은 화살표. at 은 각도에서 자리를 낸다 */
function turnArrow(at: (th: number) => THREE.Vector3, from: number, to: number, material: THREE.Material): THREE.Group {
  const pts = Array.from({ length: 33 }, (_, i) => at(from + ((to - from) * i) / 32));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.028, 8), material);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 16), material);
  head.position.copy(pts[32]);
  head.quaternion.setFromUnitVectors(V(0, 1, 0), pts[32].clone().sub(pts[30]).normalize());
  return new THREE.Group().add(tube, head);
}

export default function turbines(k: Kit): Scene3D<TurbineParams> {
  const { P } = k;
  const g = new THREE.Group();
  const metal = k.mat(P.steel, { metal: 0.6, rough: 0.35, side: THREE.DoubleSide });
  const dark = k.mat(P.iron, { metal: 0.5, rough: 0.5 });
  const shellMat = k.mat(P.steel, { opacity: 0.24, metal: 0.3, side: THREE.DoubleSide });
  const flow = bead(k);

  // ── 펠턴: 축은 z, 노즐의 물이 바퀴 아래쪽의 버킷을 +x 로 친다
  const pelton = new THREE.Group();
  const wheel = new THREE.Group();
  wheel.add(new THREE.Mesh(extrude(ringShape(0.16, 0.92), 0.2), dark), k.mesh(rod(0.16, 1.5), metal));
  const N = 16;
  for (let i = 0; i < N; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * TAU) / N;
    for (const s of [-1, 1]) {
      // 반구 컵: 벌어진 쪽이 -x, 물이 오는 쪽이다
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12, Math.PI / 2, Math.PI), metal);
      cup.position.set(0, -RB, s * 0.13);
      arm.add(cup);
    }
    arm.add(box(0.09, 0.3, 0.06, metal, [0.06, -0.99, 0], 0));
    wheel.add(arm);
  }
  pelton.add(wheel);
  const arrow = k.mat(P.text, { rough: 0.6, metal: 0 });
  // 바퀴 앞면에, 앞에서 보아 반시계(+z)
  pelton.add(turnArrow((a) => V(0.58 * Math.cos(a), 0.58 * Math.sin(a), 0.16), 0.35, 2.8, arrow));
  pelton.add(pipe(k, [V(-2.6, -RB, 0), V(-1.25, -RB, 0)], 0.19));
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.19, 0.45, 24, 1, true), shellMat);
  nozzle.rotation.z = -Math.PI / 2; nozzle.position.set(-1.02, -RB, 0);
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 18), dark);
  needle.rotation.z = -Math.PI / 2; needle.position.set(-1.02, -RB, 0);
  pelton.add(nozzle, needle, k.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 16).rotateZ(Math.PI / 2), water(k, 0.75)));
  const jet = pelton.children[pelton.children.length - 1];
  jet.position.set(-0.4, -RB, 0);
  const jetBeads = new Beads([V(-2.6, -RB, 0), V(0, -RB, 0)], flow, { n: 15, r: 0.05 });
  const splits = [1, -1].map((s) => new Beads([V(0, -RB, 0.03 * s), V(0.12, -RB, 0.14 * s), V(0.02, -RB - 0.02, 0.3 * s), V(-0.22, -RB - 0.15, 0.42 * s), V(-0.34, -RB - 0.75, 0.48 * s)], flow, { n: 8, r: 0.045 }));
  pelton.add(jetBeads, ...splits, box(3.6, 0.2, 1.8, water(k, 0.4), [-0.3, -2.3, 0], 0));
  g.add(pelton);

  // ── 반동수차 둘이 함께 쓰는 것: 나선형 케이싱, 안내날개, 흡출관
  const shared = new THREE.Group();
  shared.add(spiral(k, RC, R0, shellMat));
  // 축 둘레에, 위에서 보아 반시계(+y)
  shared.add(turnArrow((th) => cyl(0.46, th, 0.8), -1.9, 1.7, arrow));
  shared.add(pipe(k, [V(-2.6, 0, RC), V(0, 0, RC)], R0));
  for (let i = 0; i < 16; i++) {
    const th = (i * TAU) / 16;
    const er = cyl(1, th, 0);
    const d = V(Math.cos(th), 0, -Math.sin(th)).multiplyScalar(0.83).addScaledVector(er, -0.56);
    const vane = box(0.36, 0.34, 0.045, dark, [er.x * 1.14, 0, er.z * 1.14], 0.01);
    vane.rotation.y = Math.atan2(-d.z, d.x);
    shared.add(vane);
  }
  const casingPath = [V(-2.6, 0, RC), V(-1.3, 0, RC), ...Array.from({ length: 30 }, (_, i) => { const u = i / 29; return cyl(RC - R0 * 0.7 * u, u * Math.PI * 1.85, 0); })];
  const casingBeads = new Beads(casingPath, flow, { n: 34, r: 0.075 });
  shared.add(casingBeads);
  g.add(shared);

  /** 안내날개를 지나 안으로 감겨 들어와 아래로 빠지는 길. mid 는 러너를 지나는 점들 [반지름, 감긴 각, 높이] */
  const streams = (mid: [number, number, number][]) => Array.from({ length: 7 }, (_, j) => {
    const th = (j * TAU) / 7;
    const pts = [cyl(1.46, th, 0), cyl(1.12, th + 0.3, 0), ...mid.map(([r, a, y]) => cyl(r, th + a, y))];
    return new Beads(new THREE.CatmullRomCurve3(pts).getPoints(60), flow, { n: 9, r: 0.042 });
  });

  // ── 프란시스: 바깥에서 안으로 들어와 축 방향으로 나간다
  const francis = new THREE.Group();
  const runner = new THREE.Group();
  runner.add(turned([[0.02, -0.12], [0.12, -0.02], [0.3, 0.14], [0.3, 0.2], [0.02, 0.2]], dark))
  // 위 덮개는 속이 비치게 해 날개가 보인다
  runner.add(turned([[0.3, 0.16], [0.62, 0.2], [0.62, 0.24], [0.3, 0.2]], shellMat));
  for (let i = 0; i < 13; i++) {
    const th = (i * TAU) / 13;
    // 날개는 아래로 갈수록 도는 쪽의 반대로 휜다
    runner.add(sheet((u, v) => {
      const hub = [0.6 - 0.42 * u, 0.17 - 0.25 * u];
      const rim = [0.63 - 0.17 * u, -0.08 - 0.3 * u];
      return cyl(hub[0] + (rim[0] - hub[0]) * v, th - 0.85 * u * u, hub[1] + (rim[1] - hub[1]) * v);
    }, metal));
  }
  runner.add(new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 10, 48).rotateX(Math.PI / 2).translate(0, -0.39, 0), dark));
  runner.add(k.mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 24).translate(0, 0.85, 0), metal));
  runner.scale.set(1.5, 1.3, 1.5);
  const draftF = turned([[0.9, -2.3], [0.72, -0.55]], shellMat);
  const fStreams = streams([[0.9, 0.65, -0.03], [0.68, 0.95, -0.22], [0.48, 1.1, -0.58], [0.46, 1.18, -1.2], [0.52, 1.2, -2.25]]);
  francis.add(runner, draftF, ...fStreams);
  g.add(francis);

  // ── 카플란: 러너를 축 방향(위에서 아래)으로 지난다
  const kaplan = new THREE.Group();
  const prop = new THREE.Group();
  prop.add(turned([[0.02, -1.0], [0.13, -0.93], [0.2, -0.75], [0.2, -0.45], [0.1, -0.35], [0.02, -0.33]], dark));
  for (let i = 0; i < 5; i++) {
    const th = (i * TAU) / 5;
    // 위쪽 모서리가 도는 쪽으로 앞선다. 내려오는 물이 날개를 도는 쪽으로 민다
    prop.add(sheet((u, v) => {
      const r = 0.19 + 0.42 * u;
      return cyl(r, th + ((v - 0.5) * (0.28 + 0.1 * u)) / r, -0.63 + (v - 0.5) * (0.3 - 0.14 * u));
    }, metal));
  }
  prop.add(k.mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.2, 24).translate(0, 0.72, 0), metal));
  prop.position.y = -0.5;
  prop.scale.set(1.55, 1.3, 1.55);
  const draftK = turned([[1.15, -2.4], [1.02, -0.75]], shellMat);
  const kStreams = streams([[0.86, 0.55, -0.18], [0.68, 0.8, -0.65], [0.64, 0.95, -1.32], [0.64, 1.0, -1.7], [0.68, 1.02, -2.3]]);
  kaplan.add(prop, draftK, ...kStreams);
  g.add(kaplan);
  g.add(grid(k, 7, 7, -2.7));

  const is = (kind: TurbineKind) => (p: TurbineParams) => p.kind === kind;
  const reaction = (p: TurbineParams) => p.kind !== 'pelton';
  return {
    view: { az: 16, el: 14, dist: 9.5 },
    object: g,
    update(t, p) {
      pelton.visible = p.kind === 'pelton';
      shared.visible = p.kind !== 'pelton';
      francis.visible = p.kind === 'francis';
      kaplan.visible = p.kind === 'kaplan';
      // 펠턴: 버킷의 속력(1.15 × 1.2)이 분류 속력의 절반쯤이 되게 흘린다
      wheel.rotation.z = t * 1.2;
      jetBeads.move(t * 1.06);
      for (const s of splits) s.move(t * 1.1);
      runner.rotation.y = t * 1.5;
      prop.rotation.y = t * 2.2;
      casingBeads.move(t * 0.14);
      for (const s of fStreams) s.move(t * 0.3);
      for (const s of kStreams) s.move(t * 0.3);
    },
    labels: [
      { text: '노즐', at: [-1.1, -RB, 0.1], off: [-6, -28], show: is('pelton') },
      { text: '니들 밸브', at: [-1.02, -RB - 0.05, 0.1], off: [-12, 30], show: is('pelton') },
      { text: '버킷', at: [RB * 0.87, RB * 0.5, 0.2], off: [26, -10], show: is('pelton') },
      { text: '갈라져 나가는 물', at: [-0.25, -1.75, 0.45], off: [-58, 16], show: is('pelton') },
      { text: '나선형 케이싱', at: [1.55, 0.27, 0], off: [4, 10], facing: [1, 0, 0], show: reaction },
      { text: '수압관에서', at: [-2.1, 0.32, RC], off: [4, -8], facing: [0.3, 0, 1], show: reaction },
      { text: '안내날개', at: [-0.8, 0.18, 0.8], off: [-6, -8], facing: [-0.7, 0, 0.7], show: reaction },
      { text: '러너', at: [0, 0.32, 0.6], off: [0, 0], show: is('francis') },
      { text: '날개(러너)', at: [0.7, -1.3, 0.35], off: [64, 0], show: is('kaplan') },
      { text: '흡출관', at: [0, -2.15, 0.9], off: [-34, 10], facing: [0, 0, 1], show: reaction },
    ],
  };
}

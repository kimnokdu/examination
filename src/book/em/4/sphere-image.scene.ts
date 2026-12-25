import { THREE, V, type Kit } from '../../../stage/kit';
import { charge, coulomb, heads, trace, veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { radialField, sphereImages } from './images.math';

export interface SphereParams {
  /** 구의 반지름을 1 로 한 실전하까지의 거리 */
  d: number;
  grounded: boolean;
  image: boolean;
}

/** 전기력선을 그리는 범위(실전하와 구의 가운데에서) */
const BOUND = 3.2;
const R = 0.2;
const GOLD = Math.PI * (3 - Math.sqrt(5));
/** 실전하에서 뻗는 선의 수 */
const [RINGS, SPOKES] = [5, 8];

/** 선과, 그것이 구 겉을 지나는지에 따라 나눈 바깥 조각 */
export interface Lines { out: THREE.Vector3[][]; inner: THREE.Vector3[][] }

/**
 * 실전하(+1, x = d)와 영상전하의 전계를 따라간 선. 바깥 조각(out)이 실제 전기력선이고, 구 안 조각(inner)은 영상전하로 바꾸었을 때만 있다.
 * 접지하지 않은 구는 먼 쪽에서 선이 나간다. 나가는 선의 수는 겉면의 전속에 맞춘다(실전하의 선 RINGS·SPOKES 개가 전속 Q 다).
 */
export function sphereLines(d: number, grounded: boolean): Lines {
  const images = sphereImages(1, d, grounded);
  const field = coulomb([{ q: 1, at: V(d, 0, 0) }, ...images.map((s) => ({ q: s.q, at: V(s.x, 0, 0) }))]);
  const out: THREE.Vector3[][] = [];
  const inner: THREE.Vector3[][] = [];
  const middle = V(d / 2, 0, 0);
  const near = (p: THREE.Vector3) => images.some((s) => Math.hypot(p.x - s.x, p.y, p.z) < 0.07);
  /** 겉에서 안쪽으로 이어 그은 조각 */
  const within = (from: THREE.Vector3, back: boolean) => {
    const line = trace(field, from, { step: 0.02, back, max: 200, stop: (p) => near(p) || p.length() > 1.001 });
    if (line.length > 6 && line[line.length - 1].length() < 1) inner.push(back ? line.reverse() : line);
  };
  for (let i = 0; i < RINGS * SPOKES; i++) {
    const [ring, spoke] = [Math.floor(i / SPOKES), i % SPOKES];
    const cos = 1 - (2 * ring + 1) / RINGS;
    const sin = Math.sqrt(1 - cos * cos);
    const a = ((spoke + (ring % 2) / 2) / SPOKES) * 2 * Math.PI;
    const start = V(-cos, sin * Math.cos(a), sin * Math.sin(a)).multiplyScalar(R).add(V(d, 0, 0));
    const line = trace(field, start, { step: 0.03, bound: 9, max: 500, stop: (p) => p.length() <= 1 || p.distanceTo(middle) > BOUND });
    const last = line[line.length - 1];
    if (last.length() <= 1) { last.setLength(1); within(last.clone().setLength(0.999), false); }
    out.push(line);
  }
  if (!grounded) {
    // 먼 쪽에서부터 겉면의 바깥 전속을 쌓는다. 전속 1/N 마다 한 가닥
    const N = RINGS * SPOKES;
    const STEPS = 2000;
    let sum = 0;
    let next = 0.5 / N;
    let k = 0;
    for (let i = 0; i < STEPS; i++) {
      const theta = Math.PI - ((i + 0.5) * Math.PI) / STEPS;
      const e = radialField(1, d, false, theta);
      if (e <= 0) break;
      sum += (e * Math.sin(theta) * (Math.PI / STEPS)) / 2;
      while (sum >= next) {
        const phi = k++ * GOLD;
        const at = V(Math.cos(theta), Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi));
        out.push(trace(field, at.clone().multiplyScalar(1.001), { step: 0.03, bound: 9, max: 500, stop: (p) => p.distanceTo(middle) > BOUND }));
        within(at.clone().multiplyScalar(0.999), true);
        next += 1 / N;
      }
    }
  }
  return { out, inner };
}

/** 겉면의 면전하밀도(Q = 1, 반지름 1) */
export const sigma = (d: number, grounded: boolean, theta: number) => radialField(1, d, grounded, theta) / (4 * Math.PI);
/** 색이 가장 짙어지는 면전하밀도 */
const FULL = 0.25;

/** 도체구 앞의 점전하: 겉면에 생기는 전하와, 그것을 대신하는 영상전하 */
export default function sphereImage(k: Kit): Scene3D<SphereParams> {
  const { P } = k;
  const root = new THREE.Group();
  const geo = new THREE.SphereGeometry(1, 64, 48).rotateZ(-Math.PI / 2); // 극이 +x
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
  const skin = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15 }));
  const shell = veil(k, new THREE.SphereGeometry(1, 48, 32), P.steel, 0.2);
  const wire = k.mat(P.text, { rough: 0.7 });
  const earth = new THREE.Group();
  earth.add(k.tube([V(0, -1, 0), V(0, -1.75, 0)], 0.028, wire, false, 4));
  [0.28, 0.18, 0.08].forEach((w, i) => earth.add(k.tube([V(-w, -1.75 - i * 0.12, 0), V(w, -1.75 - i * 0.12, 0)], 0.028, wire, false, 2)));
  root.add(skin, shell, earth);

  const real = charge(k, 1, R);
  const ghost = charge(k, -1, 0.14);
  const core = charge(k, 1, 0.14);
  root.add(real, ghost, core);

  const solid = k.mat(P.muted, { rough: 0.7 });
  const faint = k.mat(P.muted, { rough: 0.7, opacity: 0.5 });
  const dart = k.mat(P.text, { rough: 0.6 });
  let shown = '';
  let outer = new THREE.Group();
  let inner = new THREE.Group();
  const drop = (g: THREE.Group) => { g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); root.remove(g); };
  const draw = (lines: THREE.Vector3[][], material: THREE.Material, arrows: boolean) => {
    const g = new THREE.Group();
    for (const line of lines) {
      const thin = line.filter((_, i) => i % 4 === 0 || i === line.length - 1);
      g.add(k.tube(thin, 0.011, material, false, thin.length * 2));
      if (arrows) g.add(heads(line, dart, [0.5], 0.13));
    }
    return g;
  };
  const rebuild = (d: number, grounded: boolean) => {
    const key = `${d} ${grounded}`;
    if (key === shown) return;
    shown = key;
    drop(outer); drop(inner);
    const lines = sphereLines(d, grounded);
    outer = draw(lines.out, solid, true);
    inner = draw(lines.inner, faint, false);
    root.add(outer, inner);
    const { position, color } = geo.attributes;
    const [bare, plus, minus] = [P.steel, P.north, P.south].map((c) => new THREE.Color(c));
    const c = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const s = sigma(d, grounded, Math.acos(Math.max(-1, Math.min(1, position.getX(i)))));
      c.copy(bare).lerp(s < 0 ? minus : plus, Math.min(1, Math.sqrt(Math.abs(s) / FULL)));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
  };

  return {
    view: { az: 12, el: 15, dist: 14.2, target: [0.6, 0, 0] },
    object: root,
    labels: [
      { text: '+Q', at: real, color: '--pole-n', off: [6, -24] },
      { text: '−', at: ghost, color: '--pole-s', off: [0, -18], show: (p) => p.image },
      { text: '+', at: core, color: '--pole-n', off: [0, -18], show: (p) => p.image && !p.grounded },
      { text: '접지', at: [0, -2.15, 0], show: (p) => p.grounded, off: [30, -6] },
    ],
    update(_, p) {
      rebuild(p.d, p.grounded);
      real.position.set(p.d, 0, 0);
      ghost.position.set(1 / p.d, 0, 0);
      core.position.set(0, 0, 0);
      skin.visible = !p.image;
      shell.visible = inner.visible = ghost.visible = p.image;
      core.visible = p.image && !p.grounded;
      earth.visible = p.grounded;
    },
  };
}

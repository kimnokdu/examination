import { THREE, V, type Kit } from '../../../stage/kit';
import { charge, coulomb, dim, heads, trace } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { planeSigma } from './images.math';

export interface PlaneParams {
  /** 전하와 판 사이의 거리 */
  d: number;
  /** false: 실제 모습, true: 판을 영상전하로 바꾼 모습 */
  image: boolean;
}

/** 판의 반지름, 전기력선을 그리는 높이의 끝 */
export const PLATE = 2.6;
const [TOP, R] = [2.9, 0.2];
/** 색이 가장 짙어지는 면전하밀도. 가장 가까운 거리의 발 밑 값이다 */
const FULL = -planeSigma(0, 0.8);
/** 힘 화살표의 길이 = PUSH / d². 전하 옆에서 전하보다 조금 위부터 내려 긋는다. 가장 가까울 때(0.8)도 판에 닿지 않는 값이다 */
const PUSH = 0.62;
/** 화살표가 출발하는 높이: 전하보다 이만큼 위 */
const LIFT = 0.2;
/** 화살표를 전하의 옆(처음 보는 자리의 오른쪽)으로 비켜 놓는 벡터 */
const ASIDE = V(Math.cos((26 * Math.PI) / 180), 0, -Math.sin((26 * Math.PI) / 180)).multiplyScalar(0.55);

/**
 * d 에 놓은 +전하의 전기력선(판 위쪽). 방향은 온 입체각에 고르게 뻗는다. 판(y=0)에 닿거나 그림 끝에서 멈춘다.
 * 영상전하로 바꾼 모습의 아래쪽 선은 이 선들을 그대로 거울에 비춘 것이다.
 */
export function upperLines(d: number): THREE.Vector3[][] {
  const field = coulomb([{ q: 1, at: V(0, d, 0) }, { q: -1, at: V(0, -d, 0) }]);
  const [RINGS, SPOKES] = [6, 8];
  return Array.from({ length: RINGS * SPOKES }, (_, i) => {
    const [ring, spoke] = [Math.floor(i / SPOKES), i % SPOKES];
    const cos = 1 - (2 * ring + 1) / RINGS;
    const sin = Math.sqrt(1 - cos * cos);
    const a = ((spoke + (ring % 2) / 2) / SPOKES) * 2 * Math.PI;
    const start = V(sin * Math.cos(a), cos, sin * Math.sin(a)).multiplyScalar(R).add(V(0, d, 0));
    const out = (p: THREE.Vector3) => p.y <= 0 || p.y > TOP || Math.hypot(p.x, p.z) > PLATE;
    const line = trace(field, start, { step: 0.04, bound: 9, stop: out });
    const [a1, b] = [line[line.length - 2], line[line.length - 1]];
    if (b.y < 0) b.copy(a1.clone().lerp(b, a1.y / (a1.y - b.y)));
    return line;
  });
}

/** 접지 도체판 앞의 점전하와, 판을 대신하는 영상전하 */
export default function mirrorPlane(k: Kit): Scene3D<PlaneParams> {
  const { P } = k;
  const root = new THREE.Group();

  // 판: 유도된 −전하가 짙은 곳일수록 파랗다
  const geo = new THREE.RingGeometry(0.001, PLATE, 72, 48).rotateX(-Math.PI / 2);
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.1, side: THREE.DoubleSide, transparent: true });
  const plate = new THREE.Mesh(geo, skin);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(PLATE, 0.022, 8, 96).rotateX(Math.PI / 2), k.mat(P.steel, { metal: 0.5 }));
  // 접지: 판의 가장자리에서 내린 선
  const wire = k.mat(P.text, { rough: 0.7 });
  const earth = new THREE.Group();
  earth.add(k.tube([V(0, 0, PLATE), V(0, -0.25, PLATE + 0.1), V(0, -0.55, PLATE + 0.1)], 0.028, wire, false, 12));
  [0.26, 0.17, 0.08].forEach((w, i) => earth.add(k.tube([V(-w, -0.55 - i * 0.11, PLATE + 0.1), V(w, -0.55 - i * 0.11, PLATE + 0.1)], 0.028, wire, false, 2)));
  // 처음 보는 자리에서 앞쪽 가장자리의 가운데 아래에 보이게 돌린다
  earth.rotation.y = (26 * Math.PI) / 180;
  root.add(plate, rim, earth);

  const real = charge(k, 1, R);
  const ghost = charge(k, -1, R);
  const force = k.arrow(P.force, 0.07, 0.15);
  root.add(real, ghost, force);
  const mid = new THREE.Object3D();
  const push = new THREE.Object3D();
  root.add(mid, push);

  const solid = k.mat(P.muted, { rough: 0.7 });
  const faint = k.mat(P.muted, { rough: 0.7, opacity: 0.45 });
  const dart = k.mat(P.text, { rough: 0.6 });
  const dartFaint = k.mat(P.text, { rough: 0.6, opacity: 0.45 });
  let shown = 0;
  let up = new THREE.Group();
  let down = new THREE.Group();
  let ruler = new THREE.Group();
  const drop = (g: THREE.Group) => { g.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); root.remove(g); };

  const rebuild = (d: number) => {
    if (d === shown) return;
    shown = d;
    drop(up); drop(down); drop(ruler);
    [up, down] = [new THREE.Group(), new THREE.Group()];
    for (const line of upperLines(d)) {
      const thin = line.filter((_, i) => i % 4 === 0 || i === line.length - 1);
      const flip = line.map((p) => V(p.x, -p.y, p.z)).reverse();
      up.add(k.tube(thin, 0.011, solid, false, thin.length * 2), heads(line, dart, [0.55], 0.14));
      down.add(k.tube(thin.map((p) => V(p.x, -p.y, p.z)), 0.011, faint, false, thin.length * 2), heads(flip, dartFaint, [0.45], 0.14));
    }
    // 치수선은 힘 화살표와 겹치지 않게 옆에 세운다
    ruler = dim(k, V(-0.8, 0.02, 0), V(-0.8, d, 0));
    root.add(up, down, ruler);

    const { position, color } = geo.attributes;
    const [bare, deep] = [new THREE.Color(P.steel), new THREE.Color(P.south)];
    const c = new THREE.Color();
    for (let i = 0; i < position.count; i++) {
      const s = -planeSigma(Math.hypot(position.getX(i), position.getZ(i)), d);
      c.copy(bare).lerp(deep, Math.min(1, Math.sqrt(s / FULL)));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
  };

  return {
    view: { az: 26, el: 17, dist: 14.6 },
    object: root,
    labels: [
      { text: '+Q', at: real, color: '--pole-n', off: [-22, -16] },
      { text: '−Q (영상)', at: ghost, color: '--pole-s', off: [48, 6], show: (p) => p.image },
      { text: 'F', at: push, color: '--force', off: [14, 4] },
      { text: 'd', at: mid, color: '--accent', off: [-13, 0] },
      { text: '접지 도체판', at: [-PLATE * 0.72, 0, PLATE * 0.72], show: (p) => !p.image, off: [0, 14] },
      { text: '판이 있던 자리', at: [-PLATE * 0.72, 0, PLATE * 0.72], show: (p) => p.image, off: [0, 14] },
    ],
    update(_, p) {
      rebuild(p.d);
      real.position.set(0, p.d, 0);
      ghost.position.set(0, -p.d, 0);
      mid.position.set(-0.8, p.d / 2, 0);
      ghost.visible = down.visible = p.image;
      earth.visible = !p.image;
      skin.opacity = p.image ? 0.22 : 1;
      skin.depthWrite = !p.image;
      const length = PUSH / (p.d * p.d);
      force.set3(ASIDE.clone().setY(p.d + LIFT), V(0, -1, 0), length);
      push.position.copy(ASIDE).setY(p.d + LIFT - length / 2);
    },
  };
}

import { THREE, V, type Kit } from '../../../stage/kit';
import { charge, heads, veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { C, spot, WIRE } from './net.math';

export interface SliceParams {
  /** 둘레의 등전위 원통을 보인다 */
  shells: boolean;
}

/** 도선 길이의 절반과, 자른 면이 오가는 폭 */
export const [HALF, SWING] = [2.8, 2.3];
/** 시계 한 바퀴(초) */
export const TURN = 8;
/** 전기력선의 화살촉을 놓는 u. 등전위선 0.55 와 1.1 사이라 겹치지 않는다 */
const HEAD = 0.82;
/** 길에서 u = HEAD 인 점까지의 길이의 몫. heads 는 길이로 자리를 잰다 */
function headAt(path: THREE.Vector3[]): number {
  let [to, all] = [0, 0];
  const last = ((WIRE - HEAD) / (2 * WIRE)) * (path.length - 1);
  path.slice(1).forEach((p, i) => { const l = p.distanceTo(path[i]); all += l; to += l * Math.min(1, Math.max(0, last - i)); });
  return to / all;
}
/** 시각 t 에서 자른 면의 자리(z) */
export const sliceAt = (t: number) => SWING * Math.sin((t / TURN) * 2 * Math.PI);

/** 긴 두 선전하와, 어디에서 잘라도 같은 단면의 전기력선과 등전위선 */
export default function slicePair(k: Kit): Scene3D<SliceParams> {
  const { P } = k;
  const root = new THREE.Group();
  const radius = C / Math.sinh(WIRE);
  const along = (geo: THREE.CylinderGeometry, x: number) => { geo.rotateX(Math.PI / 2).translate(x, 0, 0); return geo; };
  for (const s of [1, -1]) {
    const x = (s * C) / Math.tanh(WIRE);
    root.add(k.mesh(along(new THREE.CylinderGeometry(radius, radius, HALF * 2, 32), x), k.mat(s > 0 ? P.north : P.south, { rough: 0.4 })));
    const end = charge(k, s > 0 ? 1 : -1, radius * 1.02);
    end.position.set(x, 0, HALF);
    root.add(end);
  }
  const shells = new THREE.Group();
  for (const u of [-1.1, 1.1]) {
    const geo = along(new THREE.CylinderGeometry(C / Math.sinh(Math.abs(u)), C / Math.sinh(Math.abs(u)), HALF * 2, 64, 1, true), C / Math.tanh(u));
    shells.add(veil(k, geo, u > 0 ? P.north : P.south, 0.12));
  }
  root.add(shells);

  // 자른 면 하나: 바탕, 등전위선(원), 전기력선(두 도선을 지나는 호)
  const cut = new THREE.Group();
  cut.add(veil(k, new THREE.PlaneGeometry(7.6, 5.2), P.steel, 0.16));
  const equi = k.mat(P.accent, { rough: 0.5, glow: 0.2 });
  const line = k.mat(P.text, { rough: 0.6 });
  const loop = (u: number) => k.tube(Array.from({ length: 64 }, (_, i) => { const [x, y] = spot('pair', u, (i / 64) * 2 * Math.PI); return V(x, y, 0); }), 0.016, equi, true, 96);
  for (const u of [-1.6, -1.1, -0.55, 0.55, 1.1, 1.6]) cut.add(loop(u));
  cut.add(k.tube([V(0, -2.5, 0), V(0, 2.5, 0)], 0.016, equi, false, 2));
  for (const v of [-3, -2, -1, 1, 2, 3, 4].map((n) => (n * Math.PI) / 4)) {
    const path = Array.from({ length: 80 }, (_, i) => { const [x, y] = spot('pair', WIRE - (2 * WIRE * i) / 79, v); return V(x, y, 0); });
    cut.add(k.tube(path, 0.013, line, false, 90), heads(path, line, [headAt(path)], 0.22));
  }
  root.add(cut);

  const mark = new THREE.Object3D();
  cut.add(mark);
  mark.position.set(0, 2.75, 0);

  return {
    view: { az: 38, el: 20, dist: 15 },
    object: root,
    labels: [
      { text: '+λ', at: [C / Math.tanh(WIRE), 0, HALF], color: '--pole-n', off: [18, 16] },
      { text: '−λ', at: [-C / Math.tanh(WIRE), 0, HALF], color: '--pole-s', off: [-18, 16] },
      { text: '자른 단면', at: mark },
    ],
    update(t, p) {
      cut.position.z = sliceAt(t);
      shells.visible = p.shells;
    },
  };
}

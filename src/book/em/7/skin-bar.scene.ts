import { THREE, V } from '../../../stage/kit';
import type { SceneFactory } from '../../../stage/types';
import { roundShare } from './skin.math';

export interface SkinBarParams { /** 반지름 ÷ 침투깊이 */ q: number }
export const R = 1.15;
const [BACK, FRONT] = [-1.9, 0.5];
/** 겉면의 전류밀도를 나타내는 화살표의 길이 */
export const LONG = 1.25;
const [RINGS, SEG] = [48, 72];

const skinBar: SceneFactory<SkinBarParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  const shell = kit.mesh(new THREE.CylinderGeometry(R, R, FRONT - BACK, 72, 1, true).rotateX(Math.PI / 2), mat(P.copper, { metal: 0.6, rough: 0.4 }));
  shell.position.z = (FRONT + BACK) / 2;
  const back = kit.mesh(new THREE.CircleGeometry(R, 72).rotateY(Math.PI), mat(P.copper, { metal: 0.6, rough: 0.4 }));
  back.position.z = BACK;
  root.add(shell, back);

  // 자른 면: 반지름마다 전류밀도만큼 진하게 칠한다
  const face = new THREE.RingGeometry(0.0001, R, SEG, RINGS);
  const pos = face.attributes.position;
  face.setAttribute('color', new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3));
  const disc = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ vertexColors: true }));
  disc.position.z = FRONT;
  root.add(disc);
  const [pale, deep] = [new THREE.Color(P.surface).lerp(new THREE.Color(P.steel), 0.35), new THREE.Color(P.accent)];

  const arrows = [{ u: 0, n: 1 }, { u: 0.25, n: 6 }, { u: 0.5, n: 8 }, { u: 0.74, n: 12 }, { u: 0.98, n: 16 }].flatMap(({ u, n }) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      const arrow = kit.arrow(P.accent, 0.026, 0.13);
      root.add(arrow);
      return { u, arrow, at: V(u * R * Math.cos(a), u * R * Math.sin(a), FRONT + 0.01) };
    }));
  const depth = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 96), mat(P.text, { rough: 0.6, glow: 0.2 }));
  depth.position.z = FRONT + 0.015;
  root.add(depth);

  return {
    view: { az: 38, el: 20, dist: 8.6 },
    object: root,
    labels: [{ text: '도선', at: [0, R, BACK + 0.35], off: [0, -14] }],
    update(_, p) {
      const color = face.attributes.color as THREE.BufferAttribute;
      const c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        c.copy(pale).lerp(deep, roundShare(Math.min(1, Math.hypot(pos.getX(i), pos.getY(i)) / R), p.q));
        color.setXYZ(i, c.r, c.g, c.b);
      }
      color.needsUpdate = true;
      for (const { u, arrow, at } of arrows) arrow.set3(at, [0, 0, 1], LONG * roundShare(u, p.q));
      // 겉에서 침투깊이만큼 들어간 고리. 침투깊이가 반지름보다 크면 그릴 자리가 없다
      depth.visible = p.q > 1;
      depth.scale.setScalar(p.q > 1 ? R * (1 - 1 / p.q) : 1);
    },
  };
};
export default skinBar;

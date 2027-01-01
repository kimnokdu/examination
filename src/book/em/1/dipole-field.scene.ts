import { THREE, V, type Kit } from '../../../stage/kit';
import { charge, ring, struts, veil } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { lineRadius, lineSpans, polarPart, radial, skinRadius } from './dipole-field.math';

export interface DipoleParams {
  show: 'pair' | 'lines' | 'skins' | 'point';
  /** 점 P 의 각(도) */
  theta: number;
}

/** 점 P 까지의 거리, 전계 화살표의 길이 = K × (M/4πε0 을 1 로 한 값) */
const R = 1.8;
export const ARROW = (1.1 * R ** 3) / 2;
const [INNER, OUTER] = [0.2, 2.7];
/** 점 P 를 둔 평면의 앞쪽. 옆에서 보면 겹치므로 흐려진다 */
const FRONT: [number, number, number] = [0, 0, 1];
const rad = (d: number) => (d * Math.PI) / 180;
/** 모멘트(y 축)를 품은 평면에서의 자리. phi 는 y 축 둘레의 각 */
const at = (r: number, th: number, phi = 0) => V(r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi));

export default function dipole(k: Kit): Scene3D<DipoleParams> {
  const { P } = k;
  const root = new THREE.Group();

  // 두 전하와 모멘트. 화살표는 비스듬히 비켜 두어 0·90·180·270도 어디서도 전하에 겹치지 않게 한다
  for (const s of [1, -1] as const) { const c = charge(k, s, 0.11); c.position.y = s * 0.12; root.add(c); }
  const moment = k.arrow(P.text, 0.028, 0.14).set3([-0.27, -0.28, 0.27], [0, 1, 0], 0.56);
  root.add(moment);

  // 전기력선: 모멘트 둘레의 여섯 평면. 화살촉은 적도에서 −M 쪽을 향한다
  const lines = new THREE.Group();
  const wire = k.mat(P.a, { rough: 0.6 });
  const cone = new THREE.ConeGeometry(0.05, 0.15, 12);
  const darts: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) {
    const phi = (i * Math.PI) / 3;
    for (const c of [1, 1.8, 2.7, 4.8]) {
      for (const [a, b] of lineSpans(c, INNER, OUTER)) {
        lines.add(k.tube(Array.from({ length: 41 }, (_, j) => { const th = a + ((b - a) * j) / 40; return at(lineRadius(c, th), th, phi); }), 0.009, wire, false, 60));
      }
      if (c <= OUTER) darts.push(at(c, Math.PI / 2, phi));
    }
  }
  const heads = new THREE.InstancedMesh(cone, wire, darts.length);
  const m4 = new THREE.Matrix4();
  const q4 = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0, -1, 0));
  darts.forEach((p, i) => heads.setMatrixAt(i, m4.compose(p, q4, V(1, 1, 1))));
  heads.frustumCulled = false;
  lines.add(heads);
  root.add(lines);

  // 등전위면(±1, ±0.25)과 0 V 평면
  const skins = new THREE.Group();
  for (const [v, opacity] of [[1, 0.42], [0.25, 0.2]] as const) {
    const profile = Array.from({ length: 49 }, (_, i) => { const th = (Math.PI / 2) * (1 - i / 48); const r = skinRadius(v, th); return new THREE.Vector2(r * Math.sin(th), r * Math.cos(th)); });
    const geo = new THREE.LatheGeometry(profile, 56);
    for (const s of [1, -1]) {
      const m = veil(k, geo, s > 0 ? P.north : P.south, opacity);
      m.scale.y = s;
      skins.add(m);
    }
  }
  const disk = veil(k, new THREE.CircleGeometry(2.5, 72).rotateX(-Math.PI / 2), P.muted, 0.22);
  skins.add(disk, ring(2.5, k.mat(P.muted)));
  root.add(skins);

  // 점 P 의 전계와 두 성분
  const point = new THREE.Group();
  const ball = k.mesh(new THREE.SphereGeometry(0.07, 20, 14), k.mat(P.text));
  const er = k.arrow(P.a, 0.02, 0.13);
  const eth = k.arrow(P.a, 0.02, 0.13);
  const sum = k.arrow(P.a, 0.042, 0.2);
  const spoke = struts(Array.from({ length: 11 }, (_, i) => [V(0, (i / 11) * R, 0), V(0, ((i + 0.55) / 11) * R, 0)] as const), 0.011, k.mat(P.muted));
  const axis = struts([[V(0, 0.45, 0), V(0, 2.5, 0)]], 0.007, k.mat(P.muted));
  const arc = new THREE.Group();
  const arcMat = k.mat(P.text);
  const arcSteps = Array.from({ length: 36 }, (_, i) => {
    const m = struts([[at(0.7, rad(i * 5)), at(0.7, rad(i * 5 + 5))]], 0.012, arcMat);
    arc.add(m);
    return m;
  });
  const [tag, tagR, tagT, tagE, tagA] = [0, 1, 2, 3, 4].map(() => new THREE.Object3D());
  point.add(ball, er, eth, sum, spoke, axis, arc, tag, tagR, tagT, tagE, tagA);
  root.add(point);

  const split = (p: DipoleParams) => { const th = rad(p.theta); return { th, r: radial(R, th) * ARROW, t: polarPart(R, th) * ARROW }; };
  const both = (p: DipoleParams) => p.show === 'point' && p.theta >= 25 && p.theta <= 155 && Math.abs(p.theta - 90) >= 20;
  const is = (s: DipoleParams['show']) => (p: DipoleParams) => p.show === s;

  return {
    view: { az: 24, el: 16, dist: 11.5 },
    object: root,
    labels: [
      { text: '+Q', at: [0, 0.46, 0], show: is('pair'), color: '--pole-n' },
      { text: '−Q', at: [0, -0.44, 0], show: is('pair'), color: '--pole-s' },
      { text: 'M', at: [-0.27, 0.28, 0.27], off: [0, -12], show: (p) => p.show !== 'skins' && p.show !== 'lines' },
      { text: '+V 면', at: [0, 2, 0], off: [0, -14], show: is('skins'), color: '--pole-n' },
      { text: '−V 면', at: [0, -2, 0], off: [0, 14], show: is('skins'), color: '--pole-s' },
      { text: '0 V 평면', at: [1.9, 0, 1.6], off: [0, 14], show: is('skins'), facing: [1, 0.4, 0.8] },
      { text: 'P', at: tag, show: is('point'), facing: FRONT },
      { text: 'θ', at: tagA, show: (p) => p.show === 'point' && p.theta >= 20, facing: FRONT },
      { text: 'E', at: tagE, show: is('point'), color: '--ph-a' },
      { text: 'r성분', at: tagR, show: both, facing: FRONT },
      { text: 'θ성분', at: tagT, show: both, facing: FRONT },
    ],
    update(_, p) {
      lines.visible = p.show === 'lines';
      skins.visible = p.show === 'skins';
      point.visible = p.show === 'point';
      moment.visible = p.show === 'pair' || p.show === 'point';
      const { th, r, t } = split(p);
      const where = at(R, th);
      const out = at(1, th);
      const down = V(Math.cos(th), -Math.sin(th), 0);
      ball.position.copy(where);
      er.set3(where, out, r);
      eth.set3(where, down, t);
      const e = out.clone().multiplyScalar(r).addScaledVector(down, t);
      sum.set3(where, e, e.length());
      spoke.rotation.z = -th;
      arcSteps.forEach((m, i) => { m.visible = i * 5 < p.theta; });
      tagA.position.copy(at(1, th / 2));
      tag.position.copy(where).addScaledVector(e.clone().normalize(), -0.3);
      tagE.position.copy(where).add(e).addScaledVector(e.clone().normalize(), 0.24);
      // 화살표 끝이 전하 가까이 오면(θ 가 180° 쪽) 이름을 화살표 옆에 둔다
      if (tagE.position.length() < 0.8) tagE.position.copy(where).addScaledVector(e, 0.5).x += 0.32;
      tagR.position.copy(where).addScaledVector(out, r + Math.sign(r) * 0.3);
      tagT.position.copy(where).addScaledVector(down, t + 0.34);
    },
  };
}

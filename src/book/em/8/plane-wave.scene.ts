import { THREE, V } from '../../../stage/kit';
import type { SceneFactory } from '../../../stage/types';
import { fieldH, wave } from './wave.math';

/** line: 축 위의 화살표, planes: 진행 방향에 수직인 면 세 장. dir 은 나아가는 쪽(+1 오른쪽) */
export interface WaveParams { show: 'line' | 'planes'; dir: 1 | -1 }
export const PERIOD = 5;
/** 그림의 파장, 화살표의 가장 긴 길이, 축의 절반 길이 */
export const [LAMBDA, AMP, HALF] = [2.6, 0.85, 2.3];
const N = 31;
/** 작은 축을 둔 높이 */
const BASE = -3.24;
/** 면을 세운 자리. 반 파장보다 좁게 놓아 셋이 서로 다른 값을 보인다 */
export const SHEETS = [-0.95, 0, 0.95];
const SPOTS = [-0.7, 0, 0.7];

const plane: SceneFactory<WaveParams> = (kit) => {
  const { P, mat } = kit;
  const root = new THREE.Group();
  root.add(kit.tube([V(-HALF, 0, 0), V(HALF, 0, 0)], 0.014, mat(P.muted, { rough: 0.6 }), false, 2));
  const go = ([1, -1] as const).map((dir) => { const a = kit.arrow(P.c, 0.05, 0.26).set3([dir * HALF, 0, 0], [dir, 0, 0], 0.55); root.add(a); return { dir, a }; });

  // 방향을 읽는 작은 축. 어느 쪽으로 돌려도 파를 덮지 않게 회전의 가운데 아래에 둔다
  const axes = ([['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]] as const).map(([text, [x, y, z]]) => {
    root.add(kit.arrow(P.muted, 0.026, 0.16).set3([0, BASE, 0], [x, y, z], 0.6));
    return { text, at: [0.92 * x, BASE + 0.84 * y, 0.92 * z] as [number, number, number] };
  });

  const line = new THREE.Group();
  const xs = Array.from({ length: N }, (_, i) => -HALF + 0.06 + (i * (2 * HALF - 0.12)) / (N - 1));
  const es = xs.map(() => { const a = kit.arrow(P.a, 0.024, 0.15); line.add(a); return a; });
  const hs = xs.map(() => { const a = kit.arrow(P.b, 0.024, 0.15); line.add(a); return a; });
  // 화살표 끝을 이은 곡선
  const M = 121;
  const curve = (color: string) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 3), 3));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color }));
    l.frustumCulled = false; line.add(l);
    return g.attributes.position as THREE.BufferAttribute;
  };
  const [ce, ch] = [curve(P.a), curve(P.b)];
  root.add(line);

  const planes = new THREE.Group();
  const sheet = mat(P.accent, { rough: 0.6, opacity: 0.12, side: THREE.DoubleSide });
  const cells = SHEETS.flatMap((x) => {
    const s = kit.mesh(new THREE.PlaneGeometry(2.4, 2.4).rotateY(Math.PI / 2), sheet);
    s.position.x = x; planes.add(s);
    return SPOTS.flatMap((y) => SPOTS.map((z) => { const [e, h] = [kit.arrow(P.a, 0.03, 0.17), kit.arrow(P.b, 0.03, 0.17)]; planes.add(e, h); return { x, y, z, e, h }; }));
  });
  root.add(planes);

  return {
    view: { az: 28, el: 22, dist: 11.9, target: [0, -0.8, 0] },
    object: root,
    labels: axes,
    update(t, p) {
      const q = (t % PERIOD) / PERIOD;
      for (const g of go) g.a.visible = g.dir === p.dir;
      line.visible = p.show === 'line'; planes.visible = p.show === 'planes';
      const at = (x: number) => wave(x, q, p.dir, LAMBDA);
      // E 와 H 는 저마다 가장 클 때를 같은 길이로 그린다
      const put = (e: { set3: typeof es[0]['set3'] }, h: typeof e, x: number, y: number, z: number, size: number) => {
        const v = at(x);
        e.set3([x, y, z], [0, 1, 0], size * v);
        h.set3([x, y, z], V(...fieldH([0, 1, 0], p.dir)), size * v);
      };
      xs.forEach((x, i) => put(es[i], hs[i], x, 0, 0, AMP));
      for (const c of cells) put(c.e, c.h, c.x, c.y, c.z, 0.52);
      for (let i = 0; i < M; i++) {
        const x = xs[0] + (i * (xs[N - 1] - xs[0])) / (M - 1);
        ce.setXYZ(i, x, AMP * at(x), 0);
        ch.setXYZ(i, x, 0, AMP * at(x) * fieldH([0, 1, 0], p.dir)[2]);
      }
      ce.needsUpdate = ch.needsUpdate = true;
    },
  };
};
export default plane;

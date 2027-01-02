import { Arrow3, extrude, rod, THREE, V, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { BARS, density, leakLines, R_INNER, R_OUTER, SLIT, type Slot } from './special-cage.math';

export interface SlotParams { kind: Slot; slip: number; flux: boolean }

const D = 1.5, FRONT = D / 2, W = 1.5, BOTTOM = -3.1;
/** 고르게 흐를 때의 화살표 길이 */
const UNIT = 0.3;
const MAX_LINES = 10;
const KINDS = ['plain', 'deep', 'double'] as const;

/** 회전자의 홈 하나를 크게 키운 것. 위가 공극, 앞(+z)이 축을 따라가는 쪽 */
export default function slotCurrent(k: Kit): Scene3D<SlotParams> {
  const { P } = k;
  const g = new THREE.Group();
  const iron = [k.mat(P.iron, { metal: 0.25, rough: 0.75 }), k.laminated(P.iron)];
  const low = new THREE.Color(P.copper), high = new THREE.Color(P.accent);

  const sets = KINDS.map((kind) => {
    const set = new THREE.Group();
    const bars = BARS[kind];
    // 철심: 홈의 모양을 아래에서 위로 따라간다
    const half = (y: number) => { const b = bars.find((q) => y >= q.y0 && y <= q.y1); return Math.max(SLIT, b ? b.w(y) + 0.04 : 0) / 2; };
    const N = 90, y0 = bars[0].y0 - 0.02;
    const edge = Array.from({ length: N + 1 }, (_, i) => { const y = y0 + (i / N) * -y0; return [half(y), y] as const; });
    const shape = new THREE.Shape([[-W, 0], [-W, BOTTOM], [W, BOTTOM], [W, 0], ...[...edge].reverse(), ...edge.map(([x, y]) => [-x, y] as const)].map(([x, y]) => new THREE.Vector2(x, y)));
    set.add(new THREE.Mesh(extrude(shape, D), iron));
    // 도체: 높이마다 색이 바뀌는 조각
    const parts = bars.flatMap((b) => {
      const n = kind === 'deep' ? 16 : 1;
      return Array.from({ length: n }, (_, i) => {
        const h = (b.y1 - b.y0) / n, y = b.y0 + (i + 0.5) * h;
        const m = new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.15 });
        const geo = kind === 'double' ? rod(b === bars[0] ? R_INNER : R_OUTER, D + 0.16, 48) : new THREE.BoxGeometry(b.w(y), h, D + 0.16);
        const mesh = new THREE.Mesh(geo, m);
        mesh.position.set(0, y, 0);
        set.add(mesh);
        return { y, m };
      });
    });
    const at = kind === 'deep' ? [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95].map((u) => bars[0].y0 + u * (bars[0].y1 - bars[0].y0)) : bars.map((b) => b.mid);
    const arrows = at.map((y) => { const a = k.arrow(P.accent, 0.05, 0.17); set.add(a); return { y, a } as { y: number; a: Arrow3 }; });
    g.add(set);
    return { kind, set, parts, arrows };
  });

  // 누설자속: 홈을 건너 이의 아래로 도는 선. 앞면에 그린다
  const ink = k.mat(P.text, { rough: 0.6, metal: 0, glow: 0.3 });
  const seg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 8), ink, MAX_LINES * 4);
  const tip = new THREE.InstancedMesh(new THREE.ConeGeometry(0.05, 0.14, 14), ink, MAX_LINES * 2);
  seg.frustumCulled = tip.frustumCulled = false;
  const flux = new THREE.Group();
  flux.add(seg, tip);
  g.add(flux);
  const [q, UP] = [new THREE.Quaternion(), V(0, 1, 0)];
  const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
  const put = (i: number, a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a); const len = d.length(); seg.setMatrixAt(i, new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q.setFromUnitVectors(UP, d.normalize()), V(1, len, 1))); };

  const is = (kind: Slot) => (p: SlotParams) => p.kind === kind;
  return {
    view: { az: -48, el: 14, dist: 8.6, target: [0, -1.4, 0.3] },
    object: g,
    labels: [
      { text: '공극 쪽', at: [0.95, 0.06, 0], color: '--muted', off: [0, -12] },
      { text: '축 쪽', at: [0.95, BOTTOM, FRONT], color: '--muted', off: [0, -12], facing: [0, 0, 1] },
      { text: '막대', at: [-0.28, -0.55, FRONT + 0.05], show: is('plain'), off: [-30, 0], facing: [0, 0, 1] },
      { text: '깊은 막대', at: [-0.17, -1.75, FRONT + 0.05], show: is('deep'), off: [-42, 0], facing: [0, 0, 1] },
      { text: '바깥 농형', at: [-0.25, -0.42, FRONT + 0.05], show: is('double'), off: [-46, 0], facing: [0, 0, 1] },
      { text: '안쪽 농형', at: [-0.42, -1.52, FRONT + 0.05], show: is('double'), off: [-46, 0], facing: [0, 0, 1] },
    ],
    update(_t, p) {
      for (const s of sets) {
        s.set.visible = s.kind === p.kind;
        if (!s.set.visible) continue;
        for (const q of s.parts) q.m.color.copy(low).lerp(high, Math.min(1, density(q.y, p.slip, p.kind) / 2.6));
        for (const { y, a } of s.arrows) a.set3([0, y, FRONT + 0.08], [0, 0, 1], density(y, p.slip, p.kind) * UNIT);
      }
      flux.visible = p.flux;
      const ys = leakLines(p.slip, p.kind);
      const foot = BARS[p.kind][0].y0, z = FRONT + 0.1;
      for (let i = 0; i < MAX_LINES; i++) {
        if (i >= ys.length) { for (let j = 0; j < 4; j++) seg.setMatrixAt(4 * i + j, HIDE); tip.setMatrixAt(2 * i, HIDE); tip.setMatrixAt(2 * i + 1, HIDE); continue; }
        const x = 0.56 + 0.085 * i, [top, low] = [ys[i], foot - 0.12 - 0.085 * i];
        // 앞으로 나오는 전류를 시계 반대로 감는다: 위에서 왼쪽, 왼쪽 이에서 아래, 오른쪽 이에서 위
        const c = [V(x, top, z), V(-x, top, z), V(-x, low, z), V(x, low, z)];
        for (let j = 0; j < 4; j++) put(4 * i + j, c[j], c[(j + 1) % 4]);
        const m = low + (top - low) * 0.22; // 막대의 이름표보다 아래
        tip.setMatrixAt(2 * i, new THREE.Matrix4().compose(V(-x, m, z), q.setFromUnitVectors(UP, V(0, -1, 0)), V(1, 1, 1)));
        tip.setMatrixAt(2 * i + 1, new THREE.Matrix4().compose(V(x, m, z), q.identity(), V(1, 1, 1)));
      }
      seg.instanceMatrix.needsUpdate = tip.instanceMatrix.needsUpdate = true;
    },
  };
}

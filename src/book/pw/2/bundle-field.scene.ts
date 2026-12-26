import { THREE, V, type Kit } from '../../../stage/kit';
import { ring, struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { centers, maxField, surfaceField, type Count } from './corona.math';
import { ARROW_K, DRAW_R, LENGTH, limitOf, phaseVolt, SCALE, SPOKES, type FieldParams } from './bundle-field.math';

const COUNTS: Count[] = [1, 2, 4];

export default function bundleField(k: Kit): Scene3D<FieldParams> {
  const { P } = k;
  const g = new THREE.Group();
  const alu = k.mat(P.alu, { metal: 0.5, rough: 0.4 });
  const front = LENGTH / 2;

  const sets = COUNTS.map((n) => {
    const group = new THREE.Group();
    const at = centers(n).map(([x, y]) => [x * SCALE, y * SCALE] as const);
    const rods: [THREE.Vector3, THREE.Vector3][] = at.map(([x, y]) => [V(x, y, -front), V(x, y, front)]);
    group.add(struts(rods, DRAW_R, alu, 32));
    // 스페이서: 이웃한 소도체를 잇는다
    if (n > 1) {
      const spacers = at.map((a, i): [THREE.Vector3, THREE.Vector3] => {
        const b = at[(i + 1) % n];
        return [V(a[0], a[1], -0.5), V(b[0], b[1], -0.5)];
      }).slice(0, n === 2 ? 1 : n);
      group.add(struts(spacers, 0.05, k.mat(P.muted, { rough: 0.6 })));
    }
    const each = at.map(([x, y], i) => {
      const limit = ring(1, k.mat(P.muted, { rough: 0.8, glow: 0.3 }), 0.01);
      limit.rotation.x = Math.PI / 2;
      limit.position.set(x, y, front + 0.01);
      const arrows = Array.from({ length: SPOKES }, () => ({ low: k.arrow(P.a, 0.018, 0.11), high: k.arrow(P.a, 0.038, 0.17) }));
      group.add(limit, ...arrows.flatMap((a) => [a.low, a.high]));
      return { i, x, y, limit, arrows };
    });
    g.add(group);
    return { n, group, each };
  });

  const peak = new THREE.Object3D();
  const edge = new THREE.Object3D();
  g.add(peak, edge);
  const labels: Label<FieldParams>[] = [
    // 가장 센 곳의 이름표: 한 가닥은 화살표 오른쪽 위에, 여러 가닥은 위에 둔다
    { text: (_t, p) => `겉면 g ${maxField(p.n, phaseVolt(p.kv)).toFixed(1)}`, at: peak, color: '--ph-a', off: [34, -28], show: (p) => p.n === 1 },
    { text: (_t, p) => `가장 센 곳 g ${maxField(p.n, phaseVolt(p.kv)).toFixed(1)}`, at: peak, color: '--ph-a', off: [0, -44], show: (p) => p.n !== 1 },
    { text: (_t, p) => `한계 g ${limitOf(p.rain).toFixed(1)}`, at: edge, off: [0, 12] },
  ];

  return {
    view: { az: 26, el: 16, dist: 11 },
    object: g,
    labels,
    update(_t, p) {
      const V0 = phaseVolt(p.kv);
      const lim = limitOf(p.rain);
      const radius = DRAW_R + lim * ARROW_K;
      let best = { e: 0, x: 0, y: 0 };
      for (const s of sets) {
        s.group.visible = s.n === p.n;
        if (!s.group.visible) continue;
        for (const c of s.each) {
          c.limit.scale.set(radius, radius, radius);
          c.arrows.forEach((arrow, j) => {
            const a = (j / SPOKES) * 2 * Math.PI;
            const e = surfaceField(s.n, V0, c.i, a);
            const dir: [number, number, number] = [Math.cos(a), Math.sin(a), 0];
            const from: [number, number, number] = [c.x + DRAW_R * dir[0], c.y + DRAW_R * dir[1], front + 0.02];
            const over = e > lim;
            arrow.low.set3(from, dir, over ? 0 : e * ARROW_K);
            arrow.high.set3(from, dir, over ? e * ARROW_K : 0);
            if (e > best.e + 1e-9) best = { e, x: from[0] + dir[0] * e * ARROW_K, y: from[1] + dir[1] * e * ARROW_K };
          });
        }
      }
      peak.position.set(best.x, best.y, front);
      const c = sets.find((s) => s.n === p.n)!.each[0];
      edge.position.set(c.x, c.y - radius, front);
    },
  };
}

import { expect, it } from 'vitest';
import { Arrow3, makeKit, readPalette, V, type THREE } from '../../../stage/kit';
import { RANGE } from './equipotential';
import equipotential, { crossing, paths, PLATES, S, skins, TURN, wander, type Shape } from './equipotential.scene';
import { field, LAYOUTS, potential, type Layout } from './potential.math';

const CASES: [Layout, number][] = [['one', 3], ['one', 12], ['opposite', 3], ['opposite', 0], ['opposite', -0.5], ['same', 12], ['same', 10], ['same', 5]];
/** 그림의 자리에서의 전위 */
const volt = (shape: Layout, p: THREE.Vector3) => potential(LAYOUTS[shape], p.x / S, Math.hypot(p.y, p.z) / S);

it('면 위를 도는 전하는 전위가 바뀌지 않고, 받는 힘은 움직이는 쪽과 늘 직각이다', () => {
  for (const [shape, v] of CASES) for (let i = 0; i < 48; i++) {
    const [skin] = skins(shape, v);
    const { at, force } = wander(skin, i / 48);
    expect(Math.abs(volt(shape, at) - v), `${shape} ${v}`).toBeLessThan(0.05);
    const step = wander(skin, i / 48 + 1e-4).at.sub(at).normalize();
    expect(Math.abs(step.dot(force)), `${shape} ${v} ${i}`).toBeLessThan(0.05);
  }
});
it('화살촉은 전기력선이 면을 뚫는 자리에 놓인다', () => {
  for (const [shape, v] of CASES) {
    const hits = paths(shape).flatMap(({ l, v: along }) => crossing(l, along, v) ?? []);
    expect(hits.length, `${shape} ${v}`).toBeGreaterThan(8);
    for (const { at } of hits) expect(Math.abs(volt(shape, at) - v)).toBeLessThan(0.1);
  }
});
it('전기력선을 따라가면 전위는 낮아지기만 한다', () => {
  for (const shape of ['one', 'opposite', 'same'] as const) for (const { v } of paths(shape)) for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThan(v[i - 1]);
});

/** 막대의 모든 칸과 시계의 여러 때에 장면이 그린 힘 화살표의 꼬리와 촉 */
function pushes(shape: Shape, look: (volt: number, arrow: { tail: THREE.Vector3; tip: THREE.Vector3 }, where: string) => void) {
  const { object, update } = equipotential(makeKit(readPalette(document.body)));
  const arrow = object.children.find((o) => o instanceof Arrow3)!;
  const head = arrow.children[1];
  const { min, max, step } = RANGE[shape];
  for (let volt = min; volt <= max; volt += step) for (let i = 0; i < 48; i++) {
    update((TURN * i) / 48, { shape, volt });
    const tip = V(0, head.position.y + head.scale.y / 2, 0).applyQuaternion(arrow.quaternion).add(arrow.position);
    expect(arrow.visible).toBe(true);
    look(volt, { tail: arrow.position.clone(), tip }, `${shape} ${volt} V ${i}`);
  }
}
/** 점 c 가 선분 ab 에서 떨어진 거리 */
const apart = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { const d = b.clone().sub(a); const t = Math.min(1, Math.max(0, c.clone().sub(a).dot(d) / d.lengthSq())); return d.multiplyScalar(t).add(a).distanceTo(c); };
/** 전하의 반지름 0.26 에 화살촉의 반지름을 더한 것 */
const CLEAR = 0.26 + 0.032 * 2.6;

it('힘 화살표는 막대를 어디에 두어도 전하를 뚫지 않고, 언제나 전계 쪽을 향한다', () => {
  for (const shape of ['one', 'opposite', 'same'] as const) pushes(shape, (_, a, where) => {
    for (const s of LAYOUTS[shape]) expect(apart(a.tail, a.tip, V(s.x * S, 0, 0)), where).toBeGreaterThan(CLEAR);
    // 화살표는 공에서 떠나거나 공에서 끝난다. 두 끝 가운데 하나는 면 위에 있고, 거기서의 전계와 나란하다
    const dir = a.tip.clone().sub(a.tail).normalize();
    const along = [a.tail, a.tip.clone().addScaledVector(dir, 0.1)].map((p) => { const r = Math.hypot(p.y, p.z); const [ex, ep] = field(LAYOUTS[shape], p.x / S, r / S); return V(ex, (ep * p.y) / r, (ep * p.z) / r).normalize().dot(dir); });
    expect(Math.max(...along), where).toBeGreaterThan(0.99);
  });
});
it('평행판의 힘 화살표는 판의 겉면(0 V, 100 V)에서도 두 판 사이에 있고 −판을 향한다', () => {
  pushes('plates', (_, a, where) => {
    expect(a.tail.x, where).toBeGreaterThanOrEqual(-PLATES.gap / 2);
    expect(a.tip.x, where).toBeLessThanOrEqual(PLATES.gap / 2);
    expect(a.tip.x, where).toBeGreaterThan(a.tail.x);
  });
});

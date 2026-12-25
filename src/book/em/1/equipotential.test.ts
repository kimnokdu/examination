import { expect, it } from 'vitest';
import type { THREE } from '../../../stage/kit';
import { crossing, paths, S, skins, wander } from './equipotential.scene';
import { LAYOUTS, potential, type Layout } from './potential.math';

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

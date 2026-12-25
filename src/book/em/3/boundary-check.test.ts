import { Group, Mesh, Object3D } from 'three';
import { describe, expect, it } from 'vitest';
import { Arrow3, makeKit, readPalette } from '../../../stage/kit';
import boundaryCheck, { EPS1, EPS2, T1, type Show } from './boundary-check.scene';
import { across, components } from './boundary.math';

/** 화살표의 꼬리에서 촉 끝까지 */
const length = (a: Arrow3) => {
  const head = a.children[1] as Mesh;
  return head.position.y + head.scale.y / 2;
};

/** 한 장면에서 보이는 강조색 화살표의 길이 */
function accents(show: Show) {
  const kit = makeKit(readPalette(document.body));
  const scene = boundaryCheck(kit);
  scene.update(0, { show });
  const accent = kit.mat(kit.P.accent, { rough: 0.45, metal: 0, glow: 0.25 });
  return (scene.object.children as Object3D[])
    .filter((g): g is Group => g.visible && !!g.userData.on)
    .flatMap((g) => g.children)
    .filter((c): c is Arrow3 => c instanceof Arrow3 && (c.children[0] as Mesh).material === accent)
    .map(length);
}

describe('그림에서 같다고 가르치는 두 화살표', () => {
  it.each(['tangent', 'normal'] as const)('%s: 그려진 길이가 같다', (show) => {
    const [a, b, ...rest] = accents(show);
    expect(rest).toEqual([]);
    expect(a).toBeCloseTo(b, 8);
    expect(a).toBeGreaterThan(0.5);
  });
  it('그 길이는 1쪽의 값이면서 2쪽의 값이다', () => {
    const { theta2, e, d } = across(T1, EPS1, EPS2);
    const rad = Math.PI / 180;
    const [t] = components(T1, 1, 1).tangent(0);
    const [n] = components(T1, 1, 1).normal(0);
    expect(t[1][0] - t[0][0]).toBeCloseTo(e * Math.sin(theta2 * rad));
    expect(n[0][1] - n[1][1]).toBeCloseTo(d * Math.cos(theta2 * rad));
  });
});

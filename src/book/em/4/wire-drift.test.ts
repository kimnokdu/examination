import { describe, expect, it } from 'vitest';
import { makeKit, readPalette, THREE } from '../../../stage/kit';
import drift from './wire-drift.scene';
import { radius } from './wire-drift.math';

describe.each([0.5, 0.75, 1])('가는 곳의 지름 %s', (k) => {
  it('두 고리는 흐름에 직각으로 서서 단면을 두른다', () => {
    const { object, update } = drift(makeKit(readPalette(document.body)));
    update(0, { k, gates: true });
    object.updateMatrixWorld(true);
    const rings = object.children.filter((c) => c instanceof THREE.Mesh && c.geometry.type === 'TorusGeometry');
    expect(rings).toHaveLength(2);
    for (const r of rings) {
      const size = new THREE.Box3().setFromObject(r).getSize(new THREE.Vector3());
      const across = 2 * radius(r.position.x, k);
      expect(size.x).toBeLessThan(0.1);
      expect(size.y).toBeGreaterThanOrEqual(across);
      expect(size.z).toBeGreaterThanOrEqual(across);
    }
  });
});

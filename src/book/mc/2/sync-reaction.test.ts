import { Quaternion, Vector3, type Object3D } from 'three';
import { expect, it } from 'vitest';
import { makeKit, readPalette } from '../../../stage/kit';
import { REACTION } from './sync-machine.math';
import makeScene from './sync-reaction.scene';

const toward = (o: Object3D) => new Vector3(0, 1, 0).applyQuaternion(o.getWorldQuaternion(new Quaternion()));

it('3D의 두 화살표: 발전기의 지상은 반대쪽, 진상은 같은 쪽, 전동기는 뒤바뀐다. 돌아가는 동안에도 그대로다', () => {
  const s = makeScene(makeKit(readPalette(document.body)));
  const [f, a] = ['field', 'armature'].map((n) => s.object.getObjectByName(n)!);
  for (const t of [0, 1.3, 5]) for (const [mode, psi, dot, turn] of [['generator', 0, 0, -1], ['generator', 90, -1, 0], ['generator', -90, 1, 0], ['motor', 90, 1, 0], ['motor', -90, -1, 0], ['motor', 0, 0, 1]] as const) {
    s.update(t, { mode, psi, load: true, period: 8 });
    s.object.updateMatrixWorld(true);
    expect(toward(f).dot(toward(a))).toBeCloseTo(dot);
    // 앞에서 보아 반시계가 +: 발전기의 동상은 N극보다 뒤, 전동기의 동상은 앞
    expect(toward(f).cross(toward(a)).z).toBeCloseTo(turn);
  }
  expect(REACTION).toBeLessThan(1);
});

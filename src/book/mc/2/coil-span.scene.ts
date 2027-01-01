import { THREE, V } from '../../../stage/kit';
import type { Label, SceneFactory } from '../../../stage/types';
import { slotAngle, statorCore } from './sync-machine.parts';
import { RAD } from './sync-machine.math';
import { slotStep } from './coil-span.math';

export interface Layout { count: number; slots: number }
const core = { poles: 2, q: 2, rIn: 1.22, rOut: 1.9, L: 1.2 };

const scene: SceneFactory<Layout> = (k) => {
  const object = new THREE.Group();
  object.add(statorCore(k, core));
  const groups: (Layout & { group: THREE.Group })[] = [];
  const labels: Label<Layout>[] = [];
  for (const count of [1, 2]) for (const slots of [6, 5, 4]) {
    const group = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const a = slotAngle(core, 0, i);
      const b = a + slots * slotStep * RAD;
      const at = (angle: number, z: number, r = 1.36) => V(r * Math.cos(angle), r * Math.sin(angle), z);
      const arc = (sign: number) => Array.from({ length: 25 }, (_, j) =>
        at(a + (b - a) * j / 24, sign * (0.83 + i * 0.15), 1.36 - i * 0.23));
      const path = [at(a, 0), at(a, 0.6), ...arc(1), at(b, 0.6), at(b, 0), at(b, -0.6), ...arc(-1).reverse(), at(a, -0.6)];
      group.add(k.tube(path, 0.075 / Math.sqrt(count), k.mat(k.P.copper), true, 200));
    }
    object.add(group);
    // 이름은 묶음의 한가운데, 철심의 바깥 둘레에 놓는다
    const mid = (slotAngle(core, 0, 0) + slotAngle(core, 0, count - 1)) / 2;
    const name = (text: string, angle: number, down = 0): Label<Layout> => ({
      text, at: [2.15 * Math.cos(angle), 2.15 * Math.sin(angle), core.L / 2], facing: [0, 0, 1], off: [0, down],
      show: (p) => p.count === count && p.slots === slots,
    });
    labels.push(name('시작 홈', mid), name('돌아오는 홈', mid + slots * slotStep * RAD, slots === 6 ? 0 : 14));
    groups.push({ count, slots, group });
  }
  return {
    object, view: { az: 25, el: 16, dist: 10 }, labels,
    update(_, p) {
      for (const g of groups) g.group.visible = g.count === p.count && g.slots === p.slots;
    },
  };
};
export default scene;

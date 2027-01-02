import { THREE, V, type Kit } from '../../../stage/kit';
import { heads } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { COIL, currentPath, dotEnd, fluxes, winding, type End } from './wind.math';

/** 두 코일과 네 끝. 전류의 촉, 자속, 점은 모두 감은 길에서 셈한다 */
export default function coils(k: Kit): Scene3D<{ reverse: boolean; enter: End }> {
  const object = new THREE.Group();
  const flow = k.mat(k.P.accent, { rough: 0.45, metal: 0, glow: 0.25 });
  const { half, len, r, top } = COIL;
  const v = (p: readonly [number, number, number]) => V(...p);
  const end = (x: number, right: boolean) => x + (right ? len : -len) / 2;

  function wire(x: number, rev: boolean, color: string) {
    const g = new THREE.Group();
    const m = k.mat(color);
    g.add(k.tube(winding(x, rev).map(v), 0.05, m, false, 300));
    for (const right of [false, true]) g.add(k.tube([V(end(x, right), r, 0), V(end(x, right), top, 0)], 0.05, m, false, 2));
    object.add(g);
    return g;
  }
  /** 감김마다 앞과 뒤에 촉을 하나씩, 드나드는 끝에 화살표를 하나씩 */
  function current(x: number, rev: boolean, fromRight: boolean) {
    const g = new THREE.Group();
    const at = Array.from({ length: COIL.turns * 2 }, (_, i) => (i + 0.5) / (COIL.turns * 2));
    g.add(heads(currentPath(x, rev, fromRight).map(v), flow, at, 0.34));
    g.add(k.arrow(k.P.accent, 0.04, 0.2).set3([end(x, fromRight), top + 0.8, 0], [0, -1, 0], 0.55));
    g.add(k.arrow(k.P.accent, 0.04, 0.2).set3([end(x, !fromRight), top + 0.25, 0], [0, 1, 0], 0.55));
    object.add(g);
    return g;
  }
  const dot = () => {
    const d = k.mesh(new THREE.SphereGeometry(0.15, 24, 16), k.mat(k.P.text));
    object.add(d);
    return d;
  };
  const flux = () => {
    const a = k.arrow(k.P.b, 0.075, 0.34);
    object.add(a);
    return a;
  };

  wire(-half, false, k.P.a);
  current(-half, false, false);
  const right = [false, true].map((rev) => ({
    rev,
    wire: wire(half, rev, k.P.c),
    flow: (['C', 'D'] as End[]).map((e) => ({ e, g: current(half, rev, e === 'D') })),
  }));
  const dots = [dot(), dot()];
  const arrows = [flux(), flux()];
  const put = (i: number, x: number, sign: number) => arrows[i].set3([x - 1.05 * sign, 0, 0], [sign, 0, 0], 2.1);

  const name = (text: string, x: number, color: string) => ({ text, at: [x, top, 0] as [number, number, number], color, off: [20, 0] as [number, number] });
  return {
    object,
    view: { az: 14, el: 15, dist: 11, target: [0, 0.6, 0] },
    labels: [
      name('A', end(-half, false), '--ph-a'), name('B', end(-half, true), '--ph-a'),
      name('C', end(half, false), '--ph-c'), name('D', end(half, true), '--ph-c'),
      { text: 'Φ₁', at: [-half, -r, 0], color: '--ph-b', off: [0, 16] },
      { text: 'Φ₂', at: [half, -r, 0], color: '--ph-b', off: [0, 16] },
    ],
    update(_, p) {
      for (const s of right) {
        s.wire.visible = s.rev === p.reverse;
        for (const f of s.flow) f.g.visible = s.rev === p.reverse && f.e === p.enter;
      }
      dots[0].position.set(end(-half, false), top, 0);
      dots[1].position.set(end(half, dotEnd(p.reverse) === 'D'), top, 0);
      const f = fluxes(p.reverse, p.enter);
      put(0, -half, f.left);
      put(1, half, f.right);
    },
  };
}

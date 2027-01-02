import { THREE, V, type Kit } from '../../../stage/kit';
import { struts } from '../../../stage/parts';
import type { Label, Scene3D } from '../../../stage/types';
import { layers, layerTop, leaders, radius, STRAND, strands, VIEWS } from './cable.math';

const BOTTOM = -1.8;
const TOP = layerTop(0, 0);
export default function core(k: Kit): Scene3D<{ mode: number }> {
  const { P } = k;
  const g = new THREE.Group();
  // 도체: 겹마다 거꾸로 꼰 소선. 자른 끝은 둥근 마개로 막는다
  const copper = k.mat(P.copper, { metal: 0.3, rough: 0.45 });
  for (const { ring, r, a } of strands) {
    const turn = ring === 1 ? 1.2 : ring ? -1.2 : 0;
    const at = (u: number) => V(r * Math.cos(a + turn * u), BOTTOM + (TOP - BOTTOM) * u, r * Math.sin(a + turn * u));
    g.add(k.tube(Array.from({ length: 13 }, (_, i) => at(i / 12)), STRAND * 0.97, copper, false, 48));
    const end = k.mesh(new THREE.CircleGeometry(STRAND * 0.97, 20).rotateX(-Math.PI / 2), copper);
    end.position.copy(at(1)).add(V(0, 0.004, 0));
    g.add(end);
  }
  // 반도전층은 둘 다 검은 재료다. 안쪽 것은 소선 사이의 골까지 메운다
  const skin = [k.mat(P.text, { rough: 0.8 }), k.mat(P.accent, { rough: 0.5 }), k.mat(P.text, { rough: 0.8 }), k.mat(P.alu, { metal: 0.4, rough: 0.35 }), k.mat(P.muted, { rough: 0.8 })];
  const shells = skin.map((material, j) => {
    const [a, b] = [j ? radius[j] : 0, radius[j + 1]];
    const shell = new THREE.Group();
    const side = k.mesh(new THREE.CylinderGeometry(b, b, 1, 72, 1, true), material);
    side.position.y = 0.5;
    const top = k.mesh(new THREE.RingGeometry(a, b, 72).rotateX(-Math.PI / 2), material);
    top.position.y = 1;
    shell.add(side, top);
    shell.position.y = BOTTOM;
    g.add(shell);
    return shell;
  });
  const lines = struts(leaders.map(({ from, to }): [THREE.Vector3, THREE.Vector3] => [V(from[0], TOP + 0.03, -from[1]), V(to[0], TOP + 0.03, -to[1])]), 0.011, k.mat(P.north, { glow: 0.3 }));
  const dots = struts(leaders.map(({ from }): [THREE.Vector3, THREE.Vector3] => [V(from[0], TOP + 0.005, -from[1]), V(from[0], TOP + 0.045, -from[1])]), 0.034, k.mat(P.north, { glow: 0.3 }), 16);
  g.add(lines, dots);

  // 벗긴 모습의 이름표는 축에 달고 층의 반지름만큼 옆으로 비켜 놓는다. 돌려도 제 층의 높이에 남는다
  const labels: Label<{ mode: number }>[] = layers.flatMap((text, i): Label<{ mode: number }>[] => [
    { text, at: [0, layerTop(i, 0) - 0.26, 0], off: [(i % 2 ? 1 : -1) * Math.round(46 + 56 * radius[i]), 0], show: (p) => p.mode === 0 },
    { text, at: [leaders[i].to[0], TOP + 0.03, -leaders[i].to[1]], off: [[-14, 30, -26, 30, -14, 24][i], [-10, -10, 0, 0, 12, 12][i]], show: (p) => p.mode === 1 },
  ]);
  return {
    object: g,
    view: VIEWS[0],
    labels,
    update(_, p) {
      shells.forEach((s, j) => { s.scale.y = layerTop(j + 1, p.mode) - BOTTOM; });
      lines.visible = dots.visible = p.mode === 1;
    },
  };
}

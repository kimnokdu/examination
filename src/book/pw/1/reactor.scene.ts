import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { circuits } from './reactor.math';

export default function reactor({ P, mat }: Kit): Scene3D<{ pwr: boolean }> {
  const object = new THREE.Group();
  const layouts = [true, false].map((pwr) => {
    const group = new THREE.Group();
    object.add(group);
    function vessel(x: number, r: number, color: string) {
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.5, 40), mat(color, { opacity: 0.19 }));
      shell.position.x = x;
      group.add(shell);
      for (const y of [-0.75, 0.75]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 40), mat(color));
        rim.rotation.x = Math.PI / 2;
        rim.position.set(x, y, 0);
        group.add(rim);
      }
    }
    vessel(-1.85, 0.49, P.iron);
    for (let i = -2; i <= 2; i++) {
      group.add(box(0.07, 0.76, 0.12, mat(P.iron), [-1.85 + i * 0.15, -0.1, -0.16], 0));
    }
    if (pwr) vessel(-0.36, 0.4, P.b);
    const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.5, 0.68, 36), mat(P.c, { opacity: 0.3 }));
    turbine.position.set(1.72, 0.46, 0);
    group.add(turbine, box(1, 0.39, 0.65, mat(P.steel, { opacity: 0.3 }), [1.72, -0.79, 0], 0));
    const beads = circuits(pwr).map((path, i) => {
      const pts = path.map((p) => V(...p));
      const color = [P.c, P.south, P.a][i];
      group.add(
        struts(
          pts.slice(1).map((p, j) => [pts[j], p]),
          0.038,
          mat(color, { opacity: 0.3 }),
        ),
      );
      const flow = new Beads(pts, mat(color, { glow: 0.4 }), { n: 9, r: 0.063 });
      group.add(flow);
      return flow;
    });
    return { group, beads };
  });
  return {
    object,
    view: { az: 13, el: 12, dist: 11 },
    update(t, { pwr }) {
      layouts.forEach(({ group, beads }, i) => {
        group.visible = pwr === (i === 0);
        beads.forEach((flow) => flow.move(t / 6));
      });
    },
    labels: [
      { text: '원자로', at: [-1.85, 1.55, 0] },
      { text: '노심', at: [-1.85, -1.01, 0] },
      { text: '증기발생기', at: [-0.36, 1.57, 0], color: '--ph-b', show: (p) => p.pwr },
      { text: '터빈', at: [1.72, 1.56, 0], color: '--ph-c' },
      { text: '복수기', at: [1.72, -1.68, 0] },
    ],
  };
}

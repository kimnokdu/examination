import { THREE, V, type Kit } from '../../../stage/kit';
import { Beads, box, struts } from '../../../stage/parts';
import type { Scene3D } from '../../../stage/types';
import { circuits, PRESSURIZER, SG } from './reactor.math';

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
    if (pwr) {
      vessel(SG.x, SG.r, P.b);
      // U자 관은 2차 계통의 물에 잠겨 있다
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(SG.r - 0.02, SG.r - 0.02, 1.12, 40), mat(P.south, { opacity: 0.16 }));
      pool.position.set(SG.x, -0.12, 0);
      group.add(pool);
      for (const z of [-SG.z, SG.z]) {
        const [hot, cold] = [SG.x - SG.leg, SG.x + SG.leg];
        group.add(
          struts(
            [
              [V(hot, SG.bottom, z), V(hot, SG.top, z)],
              [V(hot, SG.top, z), V(cold, SG.top, z)],
              [V(cold, SG.top, z), V(cold, SG.bottom, z)],
            ],
            SG.tube,
            mat(P.a, { opacity: 0.3 }),
            16,
          ),
        );
      }
      const { x, y, r, h } = PRESSURIZER;
      const tank = new THREE.Mesh(new THREE.CapsuleGeometry(r, h - 2 * r, 8, 24), mat(P.a, { opacity: 0.45 }));
      tank.position.set(x, y, 0);
      group.add(tank, struts([[V(x, 0.5, 0), V(x, y - h / 2, 0)]], 0.03, mat(P.a)));
    }
    // 가로축 터빈: 증기가 들어오는 왼쪽은 좁고 나가는 오른쪽은 넓다. 같은 축에 발전기를 잇는다
    const turbine = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.46, 0.72, 36), mat(P.c, { opacity: 0.3 }));
    turbine.rotation.z = Math.PI / 2;
    turbine.position.set(1.28, 0.46, 0);
    const generator = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.56, 36), mat(P.iron));
    generator.rotation.z = Math.PI / 2;
    generator.position.set(2.18, 0.46, 0);
    group.add(turbine, generator, struts([[V(0.92, 0.46, 0), V(2.56, 0.46, 0)]], 0.05, mat(P.steel)));
    group.add(box(1, 0.39, 0.65, mat(P.steel, { opacity: 0.3 }), [1.52, -0.79, 0], 0));
    const beads = circuits(pwr).map((path, i) => {
      const pts = path.map((p) => V(...p));
      const color = [P.c, P.south, P.a, P.a][i];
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
    view: { az: 13, el: 12, dist: 10 },
    update(t, { pwr }) {
      layouts.forEach(({ group, beads }, i) => {
        group.visible = pwr === (i === 0);
        beads.forEach((flow) => flow.move(t / 6));
      });
    },
    labels: [
      { text: '원자로', at: [-1.85, 1.0, 0] },
      { text: '노심', facing: [-1, 0, 1], at: [-2.06, -0.1, -0.16], off: [-26, 0] },
      { text: '증기발생기', at: [-0.36, 1.5, 0], off: [22, 0], color: '--ph-b', show: (p) => p.pwr },
      { text: '가압기', at: [PRESSURIZER.x, 1.5, 0], off: [-14, 0], color: '--ph-a', show: (p) => p.pwr },
      { text: '터빈', at: [1.28, 0.95, 0], color: '--ph-c' },
      { text: '발전기', at: [2.2, 0.9, 0] },
      { text: '복수기', at: [1.95, -1.15, 0] },
    ],
  };
}

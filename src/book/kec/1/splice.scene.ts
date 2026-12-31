import { THREE, type Kit } from '../../../stage/kit';
import type { Scene3D } from '../../../stage/types';
import { R, SLEEVE, splice, TAPE } from './splice.math';

export interface SpliceParams {
  q: number;
  /** 접속관과 테이프를 비치게 그린다 */
  inside: boolean;
}

const END = 2.6;
const SLICES = 44;
/** 회색 피복(L3). 구리 심선, 은빛 접속관과 갈리게 어둡고 광택 없이 둔다 */
const GRAY = '#646c76';

/** x 축을 따라 누운 길이 1 의 원기둥 */
const lying = (r: number, open = false) => new THREE.CylinderGeometry(r, r, 1, 28, 1, open).rotateZ(Math.PI / 2);
const span = (m: THREE.Mesh, a: number, b: number) => { m.scale.x = Math.max(1e-4, b - a); m.position.x = (a + b) / 2; };

export default function spliceScene(k: Kit): Scene3D<SpliceParams> {
  const { P } = k;
  const g = new THREE.Group();
  const copper = k.mat(P.copper, { metal: 0.55, rough: 0.35 });
  const insulation = k.mat(GRAY, { rough: 0.95, metal: 0 });
  const strand = lying(R.strand);
  const wires = [-1, 1].map((side) => {
    const cores = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const m = new THREE.Mesh(strand, copper);
      const a = (i - 1) * (Math.PI / 3);
      if (i) m.position.set(0, 2 * R.strand * Math.sin(a), 2 * R.strand * Math.cos(a));
      g.add(m);
      return m;
    });
    const coat = new THREE.Mesh(lying(R.insulation), insulation);
    g.add(coat);
    return { side, cores, coat };
  });

  // 접속관: 다섯 토막. 둘째와 넷째가 눌린다
  const cuts = [-SLEEVE, -0.46, -0.26, 0.26, 0.46, SLEEVE];
  const metal = (inside: boolean) => k.mat(P.alu, { metal: 0.65, rough: 0.35, opacity: inside ? 0.45 : 1, side: THREE.DoubleSide });
  const sleeve = cuts.slice(1).map((b, i) => {
    const m = new THREE.Mesh(lying(1, true), metal(false));
    span(m, cuts[i], b);
    g.add(m);
    return m;
  });

  const tapeMat = (inside: boolean) => k.mat(P.steel, { rough: 0.75, metal: 0, opacity: inside ? 0.2 : 1, side: THREE.DoubleSide });
  const step = (2 * TAPE) / SLICES;
  const tape = Array.from({ length: SLICES }, (_, i) => {
    const m = new THREE.Mesh(lying(R.tape + (i % 2) * 0.012, true), tapeMat(false));
    span(m, -TAPE + i * step, -TAPE + (i + 1) * step);
    g.add(m);
    return m;
  });

  return {
    view: { az: 20, el: 22, dist: 9, target: [0, 0, 0] },
    object: g,
    update(_t, p) {
      const s = splice(p.q);
      for (const w of wires) {
        const tip = w.side * s.gap;
        const from = w.side * (s.gap + s.strip);
        const end = w.side * END;
        for (const c of w.cores) span(c, Math.min(tip, end), Math.max(tip, end));
        span(w.coat, Math.min(from, end), Math.max(from, end));
        // 벗기기 전에도 잘린 끝의 도체가 보이도록 피복을 살짝 물린다
        if (s.strip < 0.04) span(w.coat, Math.min(tip + w.side * 0.04, end), Math.max(tip + w.side * 0.04, end));
      }
      sleeve.forEach((m, i) => {
        const r = i === 1 || i === 3 ? s.dent : R.sleeve;
        m.scale.y = m.scale.z = r;
        m.visible = s.sleeve;
        m.material = metal(p.inside);
      });
      tape.forEach((m, i) => {
        m.visible = i < Math.round(s.wrap * SLICES);
        m.material = tapeMat(p.inside);
      });
    },
    // 전선을 따라 바라보면 이름이 앞쪽 피복에 겹치므로 흐려진다
    labels: [
      { text: '심선(도체)', at: [-1.1, -0.14, 0], off: [0, 18], facing: [0.3, -0.3, 1], show: (p) => p.q >= 0.6 && p.q < 1.4 },
      { text: '절연 피복', at: [1.8, -R.insulation, 0], off: [0, 18], facing: [0.7, 0.2, 0.7] },
      { text: '접속관', at: [0, R.sleeve, 0], off: [8, -20], facing: [0, 0, 1], show: (p) => p.q > 1 && (p.q <= 3 || p.inside) },
      { text: '눌러 붙인 자리', at: [0.36, -R.dent, 0], off: [0, 20], facing: [0.3, -0.3, 1], show: (p) => p.q >= 3 && (p.q <= 3 || p.inside) },
      { text: '절연 테이프', at: [-0.95, R.tape, 0], off: [-6, -14], facing: [0, 0, 1], show: (p) => p.q > 3.2 },
    ],
  };
}

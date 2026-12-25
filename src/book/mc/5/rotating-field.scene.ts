import { arcPoints, Arrow3, extrude, ringShape, rod, slottedDisc, slottedRing, THREE, V, type Kit } from '../../../stage/kit';
import type { Label, Scene3D } from '../../../stage/types';
import { barCurrent, barForce, phaseCurrents, rotorAngle } from './rotating-field.math';

export interface FieldParams {
  /** 전류를 흘린 상 */
  on: { a: boolean; b: boolean; c: boolean };
  /** 극수 */
  poles: 2 | 4 | 6;
  /** 상회전: 1 은 a-b-c, -1 은 a-c-b */
  seq: 1 | -1;
  /** 상별 자계 화살표, 합성 자계, 자속선, 자극 고리 */
  show: { each: boolean; sum: boolean; flux: boolean; poles: boolean };
  /** 농형 회전자를 보인다. 없으면 빈 원통 */
  cage: boolean;
  slip: number;
}
/** 시계 한 바퀴(초)가 전류 한 주기 */
export const PERIOD = 6;

const R_BORE = 1, R_OUT = 1.62, R_SLOT = 1.2, R_ROTOR = 0.92, L = 1.5, FRONT = L / 2;
const UNIT = 0.56; // 한 상의 최대 기자력 화살표 길이
const TAU = Math.PI * 2;
const BARS = 16;

export default function rotatingField(k: Kit): Scene3D<FieldParams> {
  const { P } = k;
  const g = new THREE.Group();
  const phaseColor = { a: P.a, b: P.b, c: P.c };

  // 고정자 철심: 극수마다 홈 수가 달라서 셋을 만들어 두고 하나만 보인다
  const stators = ([2, 4, 6] as const).map((poles) => {
    const n = poles / 2;
    const slots = 6 * n;
    const s = new THREE.Group();
    const shape = slottedRing({ rIn: R_BORE, rOut: R_OUT, rSlot: R_SLOT, n: slots, width: 0.27 / Math.sqrt(n), first: Math.PI / 2 / n });
    const core = new THREE.Mesh(extrude(shape, L), [k.mat(P.steel, { metal: 0.35, rough: 0.6 }), k.laminated(P.steel)]);
    s.add(core);
    // 도체: a, -c, b, -a, c, -b 순서로 놓인다
    const order = [['a', 1], ['c', -1], ['b', 1], ['a', -1], ['c', 1], ['b', -1]] as const;
    const signs: { ph: 'a' | 'b' | 'c'; dir: number; dot: THREE.Object3D; cross: THREE.Object3D; body: THREE.Mesh }[] = [];
    const tags: Label<FieldParams>[] = [];
    const rw = 0.092 / Math.sqrt(n ** 0.6);
    for (let i = 0; i < slots; i++) {
      const [ph, dir] = order[i % 6];
      const ang = Math.PI / 2 / n + (i * TAU) / slots;
      const [x, y] = [Math.cos(ang) * 1.095, Math.sin(ang) * 1.095];
      const body = k.mesh(rod(rw, L + 0.24, 28), k.mat(phaseColor[ph], { rough: 0.4, metal: 0.2 }));
      body.position.set(x, y, 0);
      const face = new THREE.Group();
      face.position.set(x, y, FRONT + 0.125);
      const ink = k.mat('#ffffff', { rough: 0.8, glow: 0.6 });
      const dot = k.mesh(new THREE.SphereGeometry(rw * 0.42, 18, 12).scale(1, 1, 0.4), ink);
      const cross = new THREE.Group();
      for (const r of [Math.PI / 4, -Math.PI / 4]) { const b = k.mesh(new THREE.BoxGeometry(rw * 1.5, rw * 0.3, 0.012), ink); b.rotation.z = r; cross.add(b); }
      face.add(dot, cross);
      s.add(body, face);
      signs.push({ ph, dir, dot, cross, body });
      if (n === 1) tags.push({ text: dir > 0 ? ph : `${ph}′`, at: [Math.cos(ang) * 1.42, Math.sin(ang) * 1.42, FRONT + 0.04], color: `--ph-${ph}`, show: (p) => p.poles === 2 && !p.cage, facing: [0, 0, 1] });
    }
    g.add(s);
    return { poles, group: s, signs, tags };
  });

  // 자극 고리와 자속선: 전류가 만든 자계는 모양 그대로 돌기만 하므로 묶음째 돌린다
  const fields = ([2, 4, 6] as const).map((poles) => {
    const n = poles / 2;
    const spin = new THREE.Group();
    const ring = new THREE.Group();
    const SEG = 180;
    const geo = new THREE.CylinderGeometry(R_BORE - 0.012, R_BORE - 0.012, L * 0.995, SEG, 1, true).rotateX(Math.PI / 2);
    const front = new THREE.RingGeometry(R_BORE - 0.05, R_BORE - 0.004, SEG, 1);
    for (const ge of [geo, front]) {
      const pos = ge.getAttribute('position');
      const col = new Float32Array(pos.count * 3);
      const [N, S, M] = [new THREE.Color(P.north), new THREE.Color(P.south), new THREE.Color(P.line)];
      const c = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const b = Math.cos(n * Math.atan2(pos.getY(i), pos.getX(i))); // 바깥쪽(고정자로 들어가는) 자속이 + → 고정자의 S극
        c.copy(M).lerp(b > 0 ? S : N, Math.min(1, Math.abs(b) * 1.15));
        c.toArray(col, i * 3);
      }
      ge.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.6, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0 }));
      if (ge === front) m.position.z = FRONT + 0.008;
      ring.add(m);
    }
    spin.add(ring);
    const flux = new THREE.Group();
    const line = k.mat(P.accent, { rough: 0.5, metal: 0, glow: 0.35 });
    const z = FRONT + 0.05;
    const at = (r: number, a: number) => V(r * Math.cos(a), r * Math.sin(a), z);
    for (let p = 0; p < 2 * n; p++) {
      for (const deg of n === 1 ? [12, 36, 62] : [16, 50]) {
        const al = (deg * Math.PI) / 180;
        // p 번째 자극 사이(중심각 (90° + p·180°)/n)를 감싸 도는 자속선
        const mid = (Math.PI / 2 + p * Math.PI) / n;
        const half = (Math.PI / 2 - al) / n;
        const [a0, a1] = [mid - half, mid + half];
        const ry = R_SLOT + 0.08 + (R_OUT - R_SLOT - 0.16) * (1 - deg / 75);
        const pts: THREE.Vector3[] = [];
        const inner = n === 1 ? null : R_ROTOR * (0.35 + 0.4 * (deg / 60));
        const [q0, q1] = [at(R_ROTOR, a0), at(R_ROTOR, a1)];
        // 회전자 안: 2극은 곧게, 여러 극은 안쪽으로 휘어 이웃 극으로 간다
        for (let i = 0; i <= 10; i++) {
          const u = i / 10;
          if (inner === null) pts.push(q1.clone().lerp(q0, u));
          else { const a = a1 + (a0 - a1) * u; pts.push(at(R_ROTOR - (R_ROTOR - inner) * Math.sin(Math.PI * u) ** 0.8, a)); }
        }
        pts.push(at(R_BORE + 0.1, a0));
        arcPoints(ry, a0 + 0.05 / n, a1 - 0.05 / n, 0.09).forEach((v) => pts.push(V(v.x, v.y, z)));
        pts.push(at(R_BORE + 0.1, a1));
        // 이웃한 자극 사이는 방향이 서로 반대다
        flux.add(k.tube(p % 2 ? pts.reverse() : pts, 0.0125, line, true, 160));
        const cone = k.mesh(new THREE.ConeGeometry(0.045, 0.13, 16), line);
        const [r0, a] = [(R_ROTOR + R_BORE) / 2 + 0.05, p % 2 ? a1 : a0];
        cone.position.copy(at(r0, a));
        cone.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), Math.sin(a), 0));
        flux.add(cone);
      }
    }
    spin.add(flux);
    const tags: Label<FieldParams>[] = [];
    const marks: { o: THREE.Object3D; a: number }[] = [];
    for (let p = 0; p < 2 * n; p++) {
      const o = new THREE.Object3D();
      const a = (p * Math.PI) / n;
      marks.push({ o, a });
      spin.add(o);
      tags.push({ text: p % 2 ? 'N' : 'S', at: o, color: p % 2 ? '--pole-n' : '--pole-s', show: (q) => q.poles === poles && q.show.poles, facing: [0, 0, 1] });
    }
    g.add(spin);
    return { poles, spin, ring, flux, tags, marks };
  });

  // 회전자
  const rotor = new THREE.Group();
  const plain = k.mesh(rod(R_ROTOR, L, 72), k.mat(P.iron, { metal: 0.3, rough: 0.7 }));
  const disc = slottedDisc({ r: R_ROTOR, rSlot: R_ROTOR - 0.18, n: BARS, width: 0.11, rHole: 0.2 });
  const core = new THREE.Mesh(extrude(disc, L), [k.mat(P.iron, { metal: 0.3, rough: 0.7 }), k.laminated(P.iron)]);
  const cage = new THREE.Group();
  const alu = k.mat(P.alu, { metal: 0.6, rough: 0.35 });
  const bars: { dot: THREE.Object3D; cross: THREE.Object3D; force: Arrow3; ang: number }[] = [];
  const ink = k.mat('#ffffff', { rough: 0.8, glow: 0.6 });
  const cap = k.mat(P.copper, { rough: 0.45, metal: 0.2 });
  for (let i = 0; i < BARS; i++) {
    const ang = (i * TAU) / BARS;
    const [bx, by] = [Math.cos(ang) * (R_ROTOR - 0.1), Math.sin(ang) * (R_ROTOR - 0.1)];
    const bar = k.mesh(rod(0.06, L + 0.14, 16), alu);
    bar.position.set(bx, by, 0);
    // 막대 끝의 전류 표시: 점은 앞으로 나오는 전류, 가위표는 들어가는 전류
    const end = k.mesh(rod(0.088, 0.05, 28), cap); end.position.set(bx, by, FRONT + 0.13);
    const dot = k.mesh(new THREE.SphereGeometry(0.045, 18, 12).scale(1, 1, 0.4), ink); dot.position.set(bx, by, FRONT + 0.158);
    const cross = new THREE.Group(); cross.position.copy(dot.position);
    for (const r of [Math.PI / 4, -Math.PI / 4]) { const b = k.mesh(new THREE.BoxGeometry(0.135, 0.03, 0.01), ink); b.rotation.z = r; cross.add(b); }
    const force = k.arrow(P.force, 0.028, 0.15);
    cage.add(bar, end, dot, cross, force);
    bars.push({ dot, cross, force, ang });
  }
  for (const zz of [-1, 1]) { const e = new THREE.Mesh(extrude(ringShape(R_ROTOR - 0.2, R_ROTOR - 0.005), 0.1), alu); e.position.z = zz * (FRONT + 0.06); cage.add(e); }
  const shaft = k.mesh(rod(0.2, L + 1.1, 40), k.mat(P.steel, { metal: 0.8, rough: 0.3 }));
  const mark = k.mesh(new THREE.BoxGeometry(0.06, 0.05, 0.5), k.mat(P.text, { rough: 0.8 }));
  mark.position.set(0.2, 0, FRONT + 0.3);
  rotor.add(plain, core, cage, shaft, mark);
  g.add(rotor);

  // 자계 화살표(앞면 한가운데)
  const zA = FRONT + 0.2;
  const each = { a: k.arrow(P.a, 0.032, 0.17), b: k.arrow(P.b, 0.032, 0.17), c: k.arrow(P.c, 0.032, 0.17) };
  const sum = k.arrow(P.text, 0.05, 0.24);
  g.add(each.a, each.b, each.c, sum);
  const orbit = k.mesh(new THREE.TorusGeometry(UNIT * 1.5, 0.006, 8, 96), k.mat(P.muted, { opacity: 0.7 }));
  orbit.position.z = zA;
  g.add(orbit);
  const tip = new THREE.Object3D();
  g.add(tip);

  const labels: Label<FieldParams>[] = [
    ...stators.flatMap((s) => s.tags), ...fields.flatMap((f) => f.tags),
    { text: '합성 자계', at: tip, show: (p) => p.show.sum && p.poles === 2, facing: [0, 0, 1] },
  ];

  return {
    view: { az: 24, el: 16, dist: 9.6 },
    object: g,
    labels,
    update(t, p) {
      const n = p.poles / 2;
      const wt = (TAU * t) / PERIOD;
      const i = phaseCurrents(wt, p.seq);
      const cur = { a: p.on.a ? i.a : 0, b: p.on.b ? i.b : 0, c: p.on.c ? i.c : 0 };
      for (const s of stators) {
        s.group.visible = s.poles === p.poles;
        if (s.group.visible) for (const q of s.signs) {
          const v = cur[q.ph] * q.dir;
          q.dot.visible = v > 0.04; q.cross.visible = v < -0.04;
          q.dot.scale.setScalar(0.35 + 0.65 * Math.abs(v)); q.cross.scale.setScalar(0.35 + 0.65 * Math.abs(v));
        }
      }
      const all = p.on.a && p.on.b && p.on.c;
      for (const f of fields) {
        const on = f.poles === p.poles && all;
        f.spin.visible = on; f.spin.rotation.z = (p.seq * wt) / n;
        f.ring.visible = on && p.show.poles; f.flux.visible = on && p.show.flux;
        // N, S 이름은 빈 원통일 때는 안쪽에, 농형 회전자를 보일 때는 도체를 가리지 않게 철심 위에 놓는다
        const r = p.cage ? 1.3 : R_BORE - 0.15;
        for (const m of f.marks) m.o.position.set(Math.cos(m.a) * r, Math.sin(m.a) * r, FRONT + 0.05);
      }
      const two = p.poles === 2;
      const axis = { a: 0, b: TAU / 3, c: (2 * TAU) / 3 };
      let [sx, sy] = [0, 0];
      for (const ph of ['a', 'b', 'c'] as const) {
        const [x, y] = [Math.cos(axis[ph]), Math.sin(axis[ph])];
        sx += cur[ph] * x; sy += cur[ph] * y;
        each[ph].set3([0, 0, zA], [x, y, 0], cur[ph] * UNIT);
        each[ph].visible = each[ph].visible && p.show.each && two;
      }
      const len = Math.hypot(sx, sy);
      sum.set3([0, 0, zA + 0.03], len > 1e-6 ? [sx, sy, 0] : [1, 0, 0], len * UNIT);
      sum.visible = sum.visible && p.show.sum && two;
      orbit.visible = p.show.sum && two && all;
      // 이름은 화살표를 비켜 가운데 가까이에 둔다(끝에 두면 코일의 점과 × 를 덮는다).
      // 상별 화살표는 합의 반대쪽을 향하지 않으므로 그때는 반대쪽에, N·S 이름이 앞뒤에 있을 때는 옆에 둔다
      const [ux, uy] = len > 1e-6 ? [sx / len, sy / len] : [1, 0];
      const [tx, ty] = p.show.each ? [-ux, -uy] : [-uy, ux];
      tip.position.set(tx * 0.52, ty * 0.52, zA + 0.05);

      const th = rotorAngle(wt, p);
      rotor.rotation.z = p.cage ? th : 0;
      plain.visible = !p.cage; core.visible = p.cage; cage.visible = p.cage; mark.visible = p.cage; shaft.visible = p.cage;
      if (p.cage) for (const b of bars) {
        const at = b.ang + th;
        const I = barCurrent(at, wt, p);
        b.dot.visible = I > 0.04; b.cross.visible = I < -0.04;
        b.dot.scale.setScalar(0.3 + 0.9 * Math.abs(I)); b.cross.scale.setScalar(0.3 + 0.75 * Math.abs(I));
        // 화살표는 고정자 좌표에서 막대의 처음 자리에 만들고, 도는 것은 rotor 가 맡는다
        const c = { x: Math.cos(b.ang) * (R_ROTOR - 0.1), y: Math.sin(b.ang) * (R_ROTOR - 0.1) };
        const f = barForce(c, at, wt, p);
        b.force.set3([f.from.x, f.from.y, FRONT + 0.2], [f.dir.x, f.dir.y, 0], f.len);
      }
    },
  };
}

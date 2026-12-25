/** 유도전동기 벡터도의 끝점과 이름 자리. E₁ 을 0°에 둔다. */
import { spotPicker, type Segment, type Spot } from '../../../visuals/common/spots';
import { abs, add, circuit, div, M, mul, type C, type Machine } from './induction.math';

/** 눈에 보이도록 누설 임피던스와 여자전류를 실제보다 크게 잡은 값 */
export const DRAW: Machine = { ...M, r1: 1, x1: 2, r2: 0.5, x2: 2, g0: 1 / 80, b0: 1 / 14 };

export function phasors(s: number, m: Machine = DRAW) {
  const c = circuit(s, m);
  const turn = div([abs(c.E1), 0], c.E1);
  const [e1, i1, i2, i0] = [c.E1, c.I1, c.I2, c.I0].map((z) => mul(z, turn)) as C[];
  const dr2 = mul(i2, [m.r2 / s, 0]);
  const dr1 = mul(i1, [m.r1, 0]);
  return { e1, i1, i2, i0, dr2, dx2: mul(i2, [0, m.x2]), dr1, dx1: mul(i1, [0, m.x1]), v1: add(e1, mul(i1, [m.r1, m.x1])) };
}

/** 그림의 눈금: 1 V 와 1 A 의 길이 */
export const [PV, PA] = [1.3, 3.6];
export const ORIGIN: C = [22, 84];
const [LIFT, ARC] = [7, 74];
export interface Name { text: string; spot: Spot; color: string }

export function layout(s: number, n: number) {
  const v = phasors(s);
  const at = (z: C, scale: number, from: C = ORIGIN): C => [from[0] + z[0] * scale, from[1] - z[1] * scale];
  const e1 = at(v.e1, PV);
  // 2차의 두 강하는 같은 방향의 전류에 덮이지 않게 전류의 아래쪽(시계 방향)으로 띄운다
  const len = Math.hypot(v.i2[0], v.i2[1]);
  const lift: C = [(LIFT * v.i2[1]) / len, (LIFT * v.i2[0]) / len];
  const o2 = add(ORIGIN, lift);
  const d2 = at(v.dr2, PV, o2);
  const e2 = add(e1, lift);
  const d1 = at(v.dr1, PV, e1);
  const v1 = at(v.v1, PV);
  const i2 = at(v.i2, PA);
  const i0 = at(v.i0, PA);
  const i1 = at(v.i1, PA);
  const phi = at([0, -1], 110);

  const o = ORIGIN;
  const seg = (a: C, b: C): Segment => [a[0], a[1], b[0], b[1]];
  const lines: Segment[] = [seg(o, e1), seg(o, i2)];
  if (n >= 2) lines.push(seg(o2, d2), seg(d2, e2));
  if (n >= 3) lines.push(seg(o, phi), seg(o, i0));
  if (n >= 4) lines.push(seg(i0, i1), seg(o, i1), seg(e1, d1), seg(d1, v1), seg(o, v1));

  /** 늦은 각 θ₂ 의 표시(장면 1): 전류 방향의 보조선과 호 */
  const ray = (r: number, k = 1): C => [o[0] + (r * k * v.i2[0]) / len, o[1] - (r * k * v.i2[1]) / len];
  const arc = { r: ARC, from: [o[0] + ARC, o[1]] as C, to: ray(ARC), end: ray(ARC + 14) };
  if (n === 1) lines.push(seg(o, arc.end), seg(arc.from, arc.to));

  const pick = spotPicker(lines, [[-99, -99, 1, 999], [359, -99, 999, 999], [-99, -99, 999, 2], [-99, 232, 999, 999]]);
  const names: Name[] = [];
  const lost: string[] = [];
  const put = (text: string, width: number, color: string, spots: Spot[]) => {
    const spot = pick(width, spots, 3);
    if (!spot) lost.push(text);
    names.push({ text, color, spot: spot ?? spots[0] });
  };
  const around = ([x, y]: C): Spot[] => [6, 12, 20, 28].flatMap((r): Spot[] => [
    [x + r, y + 4, 'start'], [x + r * 0.7, y - r * 0.7, 'start'], [x + r * 0.7, y + r + 6, 'start'],
    [x, y - r - 2, 'middle'], [x, y + r + 10, 'middle'], [x - r, y + 4, 'end'], [x - r * 0.7, y - r * 0.7, 'end'], [x - r * 0.7, y + r + 6, 'end'],
  ]);
  const beside = (to: C): Spot[] => [0.9, 0.75, 0.6, 0.45].flatMap((t): Spot[] => {
    const [x, y] = [o[0] + t * (to[0] - o[0]), o[1] + t * (to[1] - o[1])];
    return [[x, y - 7, 'middle'], [x, y + 17, 'middle'], [x + 9, y + 4, 'start'], [x - 9, y + 4, 'end']];
  });
  if (n === 1) put('θ_2', 14, 'var(--muted)', [[o[0] + ARC + 8, o[1] + 16, 'start'], [o[0] + ARC + 8, arc.to[1] + 6, 'start'], ...around(arc.to), [o[0] + ARC, o[1] + 30, 'middle']]);
  put('E_1', 16, 'var(--text)', [...beside(e1), ...around(e1)]);
  put('I_2′', 18, 'var(--flow)', [...around(i2), ...beside(i2)]);
  if (n >= 3) { put('φ', 10, 'var(--ph-b)', around(phi)); put('I_0', 14, 'var(--flow)', [...around(i0), ...beside(i0)]); }
  if (n >= 4) { put('I_1', 14, 'var(--flow)', [...around(i1), ...beside(i1)]); put('V_1', 16, 'var(--text)', [...around(v1), ...beside(v1)]); }
  return { arc, e1, o2, e2, d2, d1, v1, i2, i0, i1, phi, names, lost };
}

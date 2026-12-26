import { spotPicker, type Segment, type Spot } from '../../../visuals/common/spots';

export type C = [number, number];
export const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const polarC = (r: number, deg: number): C => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
export const absC = (a: C) => Math.hypot(a[0], a[1]);
export const argC = (a: C) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;

/** 1차로 환산한 값(V₂′ = 1). 눈에 보이도록 강하와 여자전류를 실제보다 크게 잡았다 */
export const R = 0.11;
export const X = 0.18;
export const I_IRON = 0.12;
export const I_MAG = 0.3;

/**
 * 부하율 m, 역률각 theta(도, 지상 +)일 때의 벡터들. V₂′ 를 0°에 둔다.
 * e 는 E₁(여자 가지에 걸리는 전압, V₁ 과 같은 방향이 양), φ 는 E₁ 보다 90° 늦다.
 */
export function phasors(m: number, theta: number) {
  const v2: C = [1, 0];
  const i2 = polarC(m, -theta);
  const dr2 = mul(i2, [R, 0]);
  const dx2 = mul(i2, [0, X]);
  const e = add(add(v2, dr2), dx2);
  const ea = argC(e);
  const fluxDeg = ea - 90;
  const i0 = add(polarC(I_IRON, ea), polarC(I_MAG, fluxDeg));
  const i1 = add(i0, i2);
  const dr1 = mul(i1, [R, 0]);
  const dx1 = mul(i1, [0, X]);
  const v1 = add(add(e, dr1), dx1);
  return { v2, i2, dr2, dx2, e, fluxDeg, i0, i1, dr1, dx1, v1 };
}

/** 그림의 눈금: 전압 1(V₂′)과 전류 1(전부하)의 길이, 원점 */
const [U, A] = [206, 92];
export const ORIGIN: C = [38, 140];

export interface Name { text: string; spot: Spot; color: string }

/**
 * 장면 n(1~5)까지 그린 벡터의 끝점과 이름 자리. 이름은 모든 화살표와 다른 이름에 걸리지 않는 첫 후보에 놓는다.
 * 자리를 못 찾은 이름은 lost 에 넣는다.
 */
export function layout(m: number, theta: number, n: number) {
  const v = phasors(m, theta);
  const at = (z: C, scale: number, from: C = ORIGIN): C => [from[0] + z[0] * scale, from[1] - z[1] * scale];
  const v2 = at(v.v2, U);
  const d2 = at(v.dr2, U, v2);
  const e = at(v.e, U);
  const d1 = at(v.dr1, U, e);
  const v1 = at(v.v1, U);
  const i0 = at(v.i0, A);
  const i2 = at(v.i2, A);
  const i1 = at(v.i1, A);
  const phi = at(polarC(1, v.fluxDeg), 78);

  const o = ORIGIN;
  const seg = (a: C, b: C): Segment => [a[0], a[1], b[0], b[1]];
  const lines: Segment[] = [seg(o, v2)];
  if (n >= 2) lines.push(seg(o, e), seg(v2, d2), seg(d2, e));
  if (n < 4 && m > 0) lines.push(seg(o, i2));
  if (n >= 3) lines.push(seg(o, phi), seg(o, i0));
  if (n >= 4) lines.push(seg(i0, i1), seg(o, i1));
  if (n >= 5) lines.push(seg(e, d1), seg(d1, v1), seg(o, v1));

  const pick = spotPicker(lines, [[-99, -99, 1, 999], [359, -99, 999, 999]]);
  const names: Name[] = [];
  const lost: string[] = [];
  const put = (text: string, width: number, color: string, spots: Spot[]) => {
    const spot = pick(width, spots, 3);
    if (!spot) lost.push(text);
    names.push({ text, color, spot: spot ?? spots[0] });
  };
  /** 끝점 둘레의 후보: 가까운 곳부터 */
  const around = ([x, y]: C): Spot[] => [6, 12, 20].flatMap((r): Spot[] => [
    [x + r, y + 4, 'start'], [x + r * 0.7, y - r * 0.7, 'start'], [x + r * 0.7, y + r + 6, 'start'],
    [x, y - r - 2, 'middle'], [x, y + r + 10, 'middle'], [x - r, y + 4, 'end'], [x - r * 0.7, y - r * 0.7, 'end'], [x - r * 0.7, y + r + 6, 'end'],
  ]);
  const along = (to: C, t: number, dy: number): Spot => [o[0] + t * (to[0] - o[0]), o[1] + t * (to[1] - o[1]) + dy, 'middle'];

  /** 화살표를 따라가며 위아래의 후보 */
  const beside = (to: C): Spot[] => [0.9, 0.75, 0.6, 0.45, 0.3].flatMap((t): Spot[] => [along(to, t, -7), along(to, t, 17)]);
  put('V_2′', 20, 'var(--text)', [along(v2, 0.82, 17), along(v2, 0.65, 17), along(v2, 0.82, -7)]);
  // E₁ 은 점선의 끝 위쪽에
  if (n >= 2) put('E_1', 16, 'var(--text)', [[e[0], e[1] - 9, 'middle'], [e[0] - 6, e[1] - 9, 'end'], [e[0] + 6, e[1] - 6, 'start'], [e[0] + 6, e[1] + 4, 'start'], along(e, 0.7, -7), along(e, 0.5, -7), [e[0], e[1] + 20, 'middle'], ...around(e), ...beside(e), [e[0] + 14, e[1] + 27, 'start']]);
  if (n >= 3) put('φ', 10, 'var(--ph-b)', around(phi));
  if (n >= 3 && (n < 4 || m >= 0.3)) put('I_0', 14, 'var(--flow)', around(i0));
  if (n < 4 && m >= 0.3) put('I_2′', 18, 'var(--flow)', around(i2));
  if (n >= 4) put(m < 0.3 ? 'I_1≈I_0' : 'I_1', m < 0.3 ? 44 : 14, 'var(--flow)', [...around(i1), ...beside(i1), [i1[0] + 6, ORIGIN[1] - 6, 'start']]);
  if (n >= 5) put('V_1', 16, 'var(--text)', [[v1[0] + 4, v1[1] - 8, 'middle'], ...around(v1), along(v1, 0.7, -7), along(v1, 0.5, -7)]);
  return { v2, d2, e, d1, v1, i0, i2, i1, phi, names, lost };
}

/** 단상 변압기 세 대(또는 두 대)의 3상 결선. 권수비는 1로 놓는다(위상과 √3 배만 본다) */
export type C = [number, number];
export type Conn = 'DD' | 'DY' | 'YD' | 'YY' | 'VV';
export const CONNS: readonly { value: Conn; label: string }[] = [
  { value: 'DD', label: 'Δ-Δ' }, { value: 'DY', label: 'Δ-Y' }, { value: 'YD', label: 'Y-Δ' }, { value: 'YY', label: 'Y-Y' }, { value: 'VV', label: 'V-V' },
];
export type Kind = 'D' | 'Y' | 'V';
export const kinds = (c: Conn): [Kind, Kind] => [c[0] as Kind, c[1] as Kind];

/** 선의 번호 0·1·2(a·b·c), 중성점은 3 */
export const N = 3;
/** k번째 변압기의 권선 양 끝이 닿는 곳 [U(또는 u), V(또는 v)] */
export function ends(kind: Kind, k: number): [number, number] | null {
  if (kind === 'Y') return [k, N];
  if (kind === 'V' && k === 2) return null;
  return [k, (k + 1) % 3];
}

export const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const abs = (a: C) => Math.hypot(a[0], a[1]);
export const arg = (a: C) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;
export const rot = (a: C, deg: number): C => {
  const r = (deg * Math.PI) / 180;
  return [a[0] * Math.cos(r) - a[1] * Math.sin(r), a[0] * Math.sin(r) + a[1] * Math.cos(r)];
};
const polar = (r: number, deg: number): C => rot([r, 0], deg);

/**
 * 각 점의 전위(페이저). 1차 선간전압의 크기를 1로 한다.
 * 감극성 단상 변압기라서 2차 권선의 전압(u − v)은 1차 권선의 전압(U − V)과 크기·위상이 같다(권수비 1).
 */
/**
 * swap 이면 이 변압기의 1차와 2차에서 같은 두 선(b와 c)을 함께 맞바꿔 잇는다. 돌려주는 전위는 선의 것이다.
 */
export function solve(conn: Conn, swap = false) {
  const [pk, sk] = kinds(conn);
  const vp = 1 / Math.sqrt(3);
  const primary: C[] = [polar(vp, 90), polar(vp, -30), polar(vp, -150), [0, 0]];
  const order = swap ? [0, 2, 1, N] : [0, 1, 2, N]; // 단자가 붙는 선(제자리로 돌아오는 맞바꿈)
  const at = order.map((n) => primary[n]); // 1차 단자의 전위
  const wind = [0, 1, 2].map((k): C => {
    const e = ends(pk, k) ?? [k, (k + 1) % 3]; // V-V 의 셋째 쪽은 두 권선의 합으로 정해진다
    return sub(at[e[0]], at[e[1]]);
  });
  const secondary: C[] = sk === 'Y'
    ? [wind[0], wind[1], wind[2], [0, 0]]
    : [0, 1, 2].map((k): C => { const d = sub(wind[k], wind[(k + 2) % 3]); return [d[0] / 3, d[1] / 3]; }).concat([[0, 0]]);
  return { primary, secondary: order.map((n) => secondary[n]) };
}

/** 2차 선간전압 V_ab 가 1차 V_AB 보다 앞선 각(도). 뒤지면 음수 */
export function shift(conn: Conn, swap = false) {
  const { primary, secondary } = solve(conn, swap);
  const d = arg(sub(secondary[0], secondary[1])) - arg(sub(primary[0], primary[1]));
  const n = ((d + 540) % 360) - 180;
  return Math.abs(n) < 1e-9 ? 0 : n;
}
/** 2차 선간전압 ÷ 1차 선간전압 (권수비 1일 때) */
export const lineRatio = (conn: Conn) => { const s = solve(conn).secondary; return abs(sub(s[0], s[1])); };

/** V결선: 1대 용량 p1 일 때의 출력, 이용률, Δ결선에 대한 출력비 */
export const vBank = (p1: number) => ({ power: Math.sqrt(3) * p1, use: Math.sqrt(3) / 2, ratio: 1 / Math.sqrt(3) });

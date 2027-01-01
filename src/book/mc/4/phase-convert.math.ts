/** 상수 변환: 스콧 결선과 3상→6상 결선. 전압은 페이저 [x, y] 이고 3상의 상순은 A-B-C 다 */
export type C = [number, number];

export const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
export const times = (k: number, a: C): C => [k * a[0], k * a[1]];
export const abs = (a: C) => Math.hypot(a[0], a[1]);
export const arg = (a: C) => (Math.atan2(a[1], a[0]) * 180) / Math.PI;
export const polar = (r: number, deg: number): C => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

/** T좌 1차 권선의 탭. 주좌 1차 권선수를 1로 놓은 권선수이자 선간전압에 대한 T좌 전압의 비 */
export const TAP = Math.sqrt(3) / 2;

/** 선간전압을 1로 한 3상 단자 A·B·C 의 전위. O 는 주좌 1차 권선(B−C)의 가운데 */
export const A = polar(1 / Math.sqrt(3), 90);
export const B = polar(1 / Math.sqrt(3), -30);
export const CC = polar(1 / Math.sqrt(3), -150);
export const O = times(0.5, add(B, CC));

/** 2차 두 전압. 주좌 권수비를 1로 놓는다. T좌의 권수비는 TAP 이다 */
export const scottVoltages = () => ({ m: sub(B, CC), t: times(1 / TAP, sub(A, O)) });

/**
 * 2차 전류(주좌 m, T좌 t)가 흐를 때 1차 선전류 [A, B, C] (단자로 들어가는 쪽이 +, 주좌 권수비 1).
 * T좌: i_A × TAP = t. 주좌의 두 반쪽: (i_B − i_C)/2 = m. 셋의 합은 0.
 */
export function scottCurrents(m: C, t: C): [C, C, C] {
  const a = times(1 / TAP, t);
  const half = times(-0.5, a);
  return [a, add(half, m), sub(half, m)];
}

/** 3상→6상의 결선 */
export type Six = 'yy' | 'dd' | 'dia' | 'ring' | 'fork';
export const SIX: readonly { value: Six; label: string }[] = [
  { value: 'yy', label: '2중 Y' }, { value: 'dd', label: '2중 Δ' }, { value: 'dia', label: '대각' }, { value: 'ring', label: '환상' }, { value: 'fork', label: '포크' },
];
export interface Winding { from: C; to: C; phase: 0 | 1 | 2; second: boolean }
export interface SixWiring { windings: Winding[]; terminals: C[]; joints: C[] }

/** 2차 권선 하나의 전압(길이 1). 상 a·b·c 는 120° 씩 뒤진다 */
export const unit = (phase: number): C => polar(1, 90 - 120 * phase);

const PH = [0, 1, 2] as const;
const ZERO: C = [0, 0];
const wind = (from: C, phase: 0 | 1 | 2, sign: 1 | -1, second = sign < 0): Winding => ({ from, to: add(from, times(sign, unit(phase))), phase, second });

/** 결선마다 권선의 양 끝과 6상 단자의 자리. 모든 권선 전압의 크기는 1이다 */
export function sixWiring(kind: Six): SixWiring {
  if (kind === 'yy') {
    const windings = [...PH.map((k) => wind(ZERO, k, 1)), ...PH.map((k) => wind(ZERO, k, -1))];
    return { windings, terminals: windings.map((w) => w.to), joints: [ZERO] };
  }
  if (kind === 'dd') {
    // 한 Δ 의 변은 a, b, c 권선. 다른 Δ 는 거꾸로 감은 권선
    const r = 1 / Math.sqrt(3);
    const loop = (start: number, sign: 1 | -1) => {
      let at = polar(r, start);
      return ([0, 2, 1] as const).map((k) => { const w = wind(at, k, sign); at = w.to; return w; });
    };
    const windings = [...loop(-60, 1), ...loop(120, -1)];
    return { windings, terminals: windings.map((w) => w.from), joints: windings.map((w) => w.from) };
  }
  if (kind === 'dia') {
    const windings = PH.map((k) => wind(times(-0.5, unit(k)), k, 1));
    return { windings, terminals: windings.flatMap((w) => [w.from, w.to]), joints: [] };
  }
  if (kind === 'ring') {
    let at = polar(1, -30);
    const windings = ([[0, 1], [1, -1], [2, 1], [0, -1], [1, 1], [2, -1]] as const).map(([k, s]) => { const w = wind(at, k, s); at = w.to; return w; });
    return { windings, terminals: windings.map((w) => w.from), joints: windings.map((w) => w.from) };
  }
  const inner = PH.map((k) => wind(ZERO, k, 1, false));
  const outer = inner.flatMap((w) => PH.filter((k) => k !== w.phase).map((k) => wind(w.to, k, -1)));
  return { windings: [...inner, ...outer], terminals: outer.map((w) => w.to), joints: [ZERO, ...inner.map((w) => w.to)] };
}

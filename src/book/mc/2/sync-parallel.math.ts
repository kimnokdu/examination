/**
 * 2-6절의 셈. 1상, 정격을 1로 잡고 두 발전기의 X_s 는 1, 저항은 0이다.
 * 복소수는 [실수, 허수]. 순환전류의 양의 방향은 1호기에서 나와 2호기로 들어가는 쪽.
 */
export type C = readonly [number, number];
export type Mismatch = 'size' | 'phase' | 'shape';
const RAD = Math.PI / 180;

/** 두 기전력(기본파). amount: 크기 차(2호기가 작으면 +), 위상차(1호기가 앞서면 +, 도) */
export function emfs(kind: Mismatch, amount: number): [C, C] {
  if (kind === 'size') return [[1, 0], [1 - amount, 0]];
  if (kind === 'phase') {
    const [c, s] = [Math.cos((amount * RAD) / 2), Math.sin((amount * RAD) / 2)];
    return [[c, s], [c, -s]];
  }
  return [[1, 0], [1, 0]];
}
/** 순환전류 = (E1 − E2) ÷ j2X_s */
export function circulating(e1: C, e2: C, xs = 1): C {
  return [(e1[1] - e2[1]) / (2 * xs), -(e1[0] - e2[0]) / (2 * xs)];
}
export const size = ([a, b]: C) => Math.hypot(a, b);
/** 발전기가 내보내는 유효·무효전력(지상 +): E × 전류의 켤레 */
export const power = (e: C, i: C): { p: number; q: number } => ({ p: e[0] * i[0] + e[1] * i[1], q: e[1] * i[0] - e[0] * i[1] });

/** 파형. 파형이 다른 경우는 1호기에만 5고조파(크기 amount)를 섞는다 */
export function waves(kind: Mismatch, amount: number) {
  const [a, b] = emfs(kind, amount);
  const h = kind === 'shape' ? amount : 0;
  const at = ([x, y]: C, wt: number) => x * Math.sin(wt) + y * Math.cos(wt);
  const i = circulating(a, b);
  const e1 = (wt: number) => at(a, wt) + h * Math.sin(5 * wt);
  const e2 = (wt: number) => at(b, wt);
  // 5고조파에는 리액턴스가 5배이고 전류는 90° 늦다
  const current = (wt: number) => at(i, wt) - (h / 10) * Math.cos(5 * wt);
  return { e1, e2, current };
}

/** 동기검정. d: 들어올 발전기가 모선보다 앞선 각(라디안). 검정등에 걸리는 전압 ÷ 상전압 */
export type Method = 'dark' | 'rotate';
const PHASE = [0, -2 * Math.PI / 3, 2 * Math.PI / 3];
/** 검정등마다 잇는 두 상: [모선의 상, 들어올 발전기의 상] */
export const PAIRS: Record<Method, readonly (readonly [number, number])[]> = { dark: [[0, 0], [1, 1], [2, 2]], rotate: [[0, 0], [1, 2], [2, 1]] };
export const lampVoltage = (d: number, [bus, gen]: readonly [number, number]) => 2 * Math.abs(Math.sin((PHASE[gen] + d - PHASE[bus]) / 2));

/** 부하 분담. 단자전압 1, 두 발전기의 X_s 1. 합성 부하는 그대로 두고 1호기의 몫만 정한다 */
export const LOAD = { p: 1.2, q: 0.9 };
/** 둘이 똑같이 나눌 때의 기전력 */
export const EVEN_EMF = Math.hypot(1 + LOAD.q / 2, LOAD.p / 2);
/** p1: 1호기의 유효전력(원동기), e1: 1호기의 기전력(여자). 무효전력은 여기서 정해진다 */
export function split(p1: number, e1: number) {
  const q1 = Math.sqrt(e1 * e1 - p1 * p1) - 1;
  const unit = (p: number, q: number) => ({
    p, q,
    /** 지상 전류는 아래(허수 −) */
    i: [p, -q] as C,
    e: Math.hypot(1 + q, p),
    delta: Math.atan2(p, 1 + q) / RAD,
    pf: p / Math.hypot(p, q),
  });
  return [unit(p1, q1), unit(LOAD.p - p1, LOAD.q - q1)] as const;
}

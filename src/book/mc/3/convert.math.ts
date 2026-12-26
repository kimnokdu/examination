/** 3-4절의 셈: 초퍼, 인버터, PWM, 교류 위상제어, 사이클로컨버터. 모두 이상적인 소자다 */
const TAU = Math.PI * 2;
const mod = (x: number, m: number) => ((x % m) + m) % m;

export type ChopperKind = 'down' | 'up';
/** 그림의 모형: 스위칭 주기 × 저항 / 인덕턴스. 클수록 코일 전류가 많이 출렁인다 */
export const CHOPPER_TRL = 0.6;

/** 출력 평균 전압 V_o / V_i. k 는 통류율 */
export const chopperGain = (kind: ChopperKind, k: number) => (kind === 'down' ? k : 1 / (1 - k));

/** 코일 전류의 출렁임 폭 / 평균 */
export const chopperRipple = (kind: ChopperKind, k: number) => CHOPPER_TRL * (kind === 'down' ? 1 - k : k * (1 - k) ** 2);

/**
 * 정상 상태의 한 순간(u 는 스위칭 주기 안의 자리 0~1). 콘덴서가 커서 출력은 일정하다고 본다.
 * vs 는 스위치 쪽 마디의 전압 / V_i, iL 과 iC 는 코일 평균 전류를 1 로 한 값(iC > 0 이면 채우는 중)
 */
export function chopperAt(kind: ChopperKind, k: number, u: number) {
  const x = mod(u, 1);
  const on = x < k;
  const r = chopperRipple(kind, k);
  const iL = on ? 1 - r / 2 + (r * x) / k : 1 + r / 2 - (r * (x - k)) / (1 - k);
  const load = kind === 'down' ? 1 : 1 - k;
  const iC = kind === 'down' ? iL - load : (on ? 0 : iL) - load;
  const vs = kind === 'down' ? (on ? 1 : 0) : on ? 0 : chopperGain(kind, k);
  return { on, iL, iC, load, vs };
}

/** 사각파 인버터의 부하: 시상수 L/R 을 출력 주기의 몇 배로 두었는가 */
export const INVERTER_TAU = 1 / 6;

/** u 는 출력 한 주기 안의 자리(0~1). v 는 ±1(전원 전압이 1), i 는 v/R 을 1 로 한 부하 전류 */
export function squareAt(load: 'R' | 'L', u: number) {
  const x = mod(u, 1);
  const v = x < 0.5 ? 1 : -1;
  if (load === 'R') return { v, i: v };
  const peak = Math.tanh(0.25 / INVERTER_TAU);
  const i = v * (1 - (1 + peak) * Math.exp(-(x % 0.5) / INVERTER_TAU));
  return { v, i };
}

/** −1 과 1 사이의 삼각파. 위상 0 에서 0 이고 올라간다 */
export const triangle = (u: number) => 1 - 4 * Math.abs(mod(u + 0.25, 1) - 0.5);

/** 양극성 PWM: 지령 사인파(크기 ma)가 삼각파(한 주기에 mf 번)보다 크면 +1, 아니면 −1 */
export const pwm = (ma: number, mf: number, wt: number) => (ma * Math.sin(wt) > triangle((wt / TAU) * mf) ? 1 : -1);

/** 파형의 n 배 주파수 sin 성분의 크기(한 주기의 푸리에 계수) */
export function sineAmplitude(f: (wt: number) => number, n = 1, steps = 20000): number {
  let s = 0;
  for (let i = 0; i < steps; i++) {
    const wt = ((i + 0.5) / steps) * TAU;
    s += f(wt) * Math.sin(n * wt);
  }
  return (2 * s) / steps;
}

/** 교류 위상제어(저항 부하): 두 반 주기 모두 alpha 뒤부터 전원이 걸린다. 전원의 최댓값이 1 */
export function acOutput(wt: number, alpha: number): number {
  return mod(wt, Math.PI) >= alpha ? Math.sin(wt) : 0;
}
/** 출력 전압의 실효값 / 전원 실효값 */
export const acRms = (alpha: number) => Math.sqrt(Math.max(0, 1 - alpha / Math.PI + Math.sin(2 * alpha) / TAU));

/** 사이클로컨버터(점호각 0, 저항 부하): 전원 반 주기 n 개마다 출력의 부호를 바꾼다. 출력 주파수는 전원의 1/n */
export function cyclo(n: number, wt: number): { v: number; group: 'P' | 'N' } {
  const group = Math.floor(mod(wt, TAU * n) / (Math.PI * n)) === 0 ? 'P' : 'N';
  return { v: (group === 'P' ? 1 : -1) * Math.abs(Math.sin(wt)), group };
}

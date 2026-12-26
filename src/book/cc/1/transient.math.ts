/** RL, RC 회로처럼 저장 소자가 하나(1차)인 과도현상의 셈 */

/** 처음값 x0 에서 끝값 xf 로 시정수 tau 를 가지고 옮겨 가는 값 */
export const firstOrder = (x0: number, xf: number, tau: number, t: number) => xf + (x0 - xf) * Math.exp(-t / tau);
/** firstOrder 를 0 부터 t 까지 더한 것. 흐른 전하나 흐름 점의 거리에 쓴다 */
export const firstOrderArea = (x0: number, xf: number, tau: number, t: number) => xf * t + (x0 - xf) * tau * (1 - Math.exp(-t / tau));
/** 끝값의 frac(0~1)에 이르는 시간. 0 에서 오르는 양의 것 */
export const timeToReach = (frac: number, tau: number) => -tau * Math.log(1 - frac);
/** 10 % 에서 90 % 까지 */
export const riseTime = (tau: number) => timeToReach(0.9, tau) - timeToReach(0.1, tau);

export type RlMode = 'on' | 'short';
/** 직렬 RL. on: 전류 0 에서 전압 e 를 넣는다. short: e/r 이 흐르던 것을 전원을 떼며 단락한다 */
export function rlSeries(mode: RlMode, e: number, r: number, l: number, t: number) {
  const tau = l / r;
  const [i0, iEnd] = mode === 'on' ? [0, e / r] : [e / r, 0];
  const i = firstOrder(i0, iEnd, tau, t);
  const vR = r * i;
  return { tau, i0, iEnd, i, vR, vL: (mode === 'on' ? e : 0) - vR };
}

export type RcMode = 'charge' | 'discharge';
/** 직렬 RC. 전류는 충전 방향이 +. charge: 빈 콘덴서에 e 를 넣는다. discharge: e 로 찬 것을 저항에 잇는다 */
export function rcSeries(mode: RcMode, e: number, r: number, c: number, t: number) {
  const tau = r * c;
  const [v0, vEnd] = mode === 'charge' ? [0, e] : [e, 0];
  const vC = firstOrder(v0, vEnd, tau, t);
  const i = ((mode === 'charge' ? e : 0) - vC) / r;
  return { tau, vC, i, vR: r * i };
}

/**
 * 전원 e, 직렬 저항 r1 뒤에 r2 와 코일이 병렬인 회로. t=0 에 닫는다(코일 전류 0).
 * 코일에서 본 테브난 저항은 r1 ∥ r2 다.
 */
export function rlDivider(e: number, r1: number, r2: number, l: number, t: number) {
  const rth = (r1 * r2) / (r1 + r2);
  const tau = l / rth;
  const iL = firstOrder(0, e / r1, tau, t);
  // 마디 전압: (e − v)/r1 = v/r2 + iL
  const v = (e / r1 - iL) * rth;
  return { rth, tau, iL, v, i1: (e - v) / r1, i2: v / r2 };
}

/**
 * 높이 1, 폭 1 과 쉼 1 이 되풀이되는 구형파를 직렬 RC 에 넣고 오래 지난 뒤의 모습.
 * t 는 폭 T_w 를 단위로 한 시간, k 는 τ/T_w 다. vC + vR = vi.
 */
export function pulseResponse(k: number, t: number) {
  const phase = ((t % 2) + 2) % 2;
  const decay = Math.exp(-1 / k);
  const high = 1 / (1 + decay);
  const low = decay * high;
  const on = phase < 1;
  const vi = on ? 1 : 0;
  const vC = on ? firstOrder(low, 1, k, phase) : firstOrder(high, 0, k, phase - 1);
  return { vi, vC, vR: vi - vC };
}

/** 오래 되풀이한 뒤 콘덴서 전압이 흔들리는 폭(입력 높이 = 1). 펄스와 쉼의 길이가 같다 */
export const capacitorSwing = (k: number) => Math.tanh(1 / (2 * k));

/** 콘덴서 출력의 세로를 저항 출력(폭 2.2)의 몇 배로 늘릴지. 파형이 그래프 높이의 82 % 를 넘지 않는 가장 큰 배수다 */
export const capacitorZoom = (k: number) => [20, 10, 5, 2].find((m) => m * capacitorSwing(k) <= 1.8) ?? 1;

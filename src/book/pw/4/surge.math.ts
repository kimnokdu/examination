/** 4-1: 진행파의 반사와 투과, 충전전류를 끊을 때의 전압, 표준충격파형 */

/**
 * 특성임피던스 z1 의 선로에서 z2 로 들어갈 때의 계수. z2 = 0 은 단락, Infinity 는 개방.
 * 전류는 나아가는 오른쪽이 양이라, 반사파의 전류는 전압과 부호가 반대다.
 */
export function junction(z1: number, z2: number) {
  const rho = z2 === Infinity ? 1 : (z2 - z1) / (z2 + z1);
  const tau = z2 === Infinity ? 2 : (2 * z2) / (z2 + z1);
  return {
    rho, tau,
    /** 입사 전류를 1로 본 반사 전류와 투과 전류 */
    rhoI: -rho,
    tauI: z2 === Infinity ? 0 : (2 * z1) / (z2 + z1),
  };
}

/** 한 점에서 갈라지는 선로들의 합성 특성임피던스(병렬) */
export const parallel = (list: readonly number[]) => 1 / list.reduce((s, z) => s + 1 / z, 0);

/** 펄스의 길이, 앞뒤 비탈의 길이(선로 한쪽 길이를 1로 본다) */
export const [PULSE, EDGE] = [0.5, 0.14];
/** 맨 앞에서 뒤로 u 만큼 떨어진 곳의 높이. 앞과 뒤가 매끄러운 사다리꼴 */
export function pulse(u: number): number {
  if (u <= 0 || u >= PULSE) return 0;
  const k = Math.min(1, u / EDGE, (PULSE - u) / EDGE);
  return (1 - Math.cos(Math.PI * k)) / 2;
}

/** 시간 phase(0~1)일 때 파의 맨 앞이 있는 곳. 이음매는 0 이고 왼쪽 끝은 −1. 처음에 파 하나가 다 보인다 */
export const front = (phase: number) => -0.5 + 1.8 * phase;

/**
 * 이음매에서 x(왼쪽 −1 ~ 오른쪽 1) 떨어진 곳의 전압과 전류. 전압은 입사파의 높이 1, 전류는 입사 전류 1이 단위다.
 * 오른쪽의 전파속도는 왼쪽과 같게 둔다.
 */
export function waveAt(x: number, phase: number, z1: number, z2: number) {
  const { rho, tau, rhoI, tauI } = junction(z1, z2);
  const s = front(phase);
  if (x <= 0) {
    const vi = pulse(s - x);
    const vr = rho * pulse(s + x);
    const ii = vi;
    const ir = rhoI * pulse(s + x);
    return { vi, vr, v: vi + vr, ii, ir, i: ii + ir };
  }
  const p = pulse(s - x);
  return { vi: 0, vr: 0, v: tau * p, ii: 0, ir: 0, i: tauI * p };
}

/**
 * 무부하 선로의 충전전류를 0에서 끊고(t = 0, 전원이 최대), 반 주기마다 n 번 재점호했다가
 * 고주파 전류의 첫 0에서 다시 끊길 때 선로에 남는 전압. 전원 최댓값이 1. 손실이 없는 이상적인 값이다
 */
export function trappedAfter(n: number): number {
  let v = 1;
  for (let k = 1; k <= n; k++) {
    const e = Math.cos(Math.PI * k); // k 번째 재점호 때의 전원
    v = e - (v - e); // 전원 값을 가운데로 반대편까지 넘어간다
  }
  return v;
}
/** 재점호의 급한 변화를 그림에서 차지하는 폭(주기 단위). 실제보다 훨씬 넓게 그린다 */
export const SWING = 0.08;
/** 주기 단위의 때 t 에서 전원 e, 선로 v, 전류 i(끊기 전), 차단기 양단 across. 닫혔거나 아크로 이어진 동안(on)은 양단이 0 이다 */
export function switching(t: number, restrikes: number) {
  const e = Math.cos(2 * Math.PI * t);
  if (t < 0) return { e, v: e, i: -Math.sin(2 * Math.PI * t), on: true, across: 0 };
  let v = 1;
  let on = false;
  for (let k = 1; k <= restrikes; k++) {
    const at = k / 2;
    if (t < at) break;
    const [from, to] = [trappedAfter(k - 1), trappedAfter(k)];
    const u = Math.min(1, (t - at) / SWING);
    v = from + (to - from) * ((1 - Math.cos(Math.PI * u)) / 2);
    on = u < 1;
  }
  return { e, v, i: 0, on, across: on ? 0 : e - v };
}

/** 1.2/50 μs 를 지수 두 개의 차로 나타낸 값(시간은 μs) */
const [A, B] = [1 / 68.2, 1 / 0.405];
const raw = (t: number) => (t <= 0 ? 0 : Math.exp(-A * t) - Math.exp(-B * t));
export const CREST_AT = Math.log(B / A) / (B - A);
export const impulse = (t: number) => raw(t) / raw(CREST_AT);
/** 높이가 level 이 되는 때. rising 이면 앞쪽 */
export function timeAt(level: number, rising: boolean): number {
  let [lo, hi] = rising ? [0, CREST_AT] : [CREST_AT, 500];
  for (let k = 0; k < 60; k++) {
    const m = (lo + hi) / 2;
    if ((impulse(m) < level) === rising) lo = m; else hi = m;
  }
  return lo;
}
/** 30 %와 90 % 점을 잇는 직선으로 정하는 규약원점, 파두장, 파미장 [μs] */
export function impulseTimes() {
  const [t30, t90] = [timeAt(0.3, true), timeAt(0.9, true)];
  const origin = t30 - 0.5 * (t90 - t30);
  return { t30, t90, origin, front: (t90 - t30) / 0.6, tail: timeAt(0.5, false) - origin };
}

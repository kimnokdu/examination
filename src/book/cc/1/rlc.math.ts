/** RLC 직렬과 교류를 넣은 RL 의 과도현상. 전류는 전원의 + 에서 나가 코일로 들어가는 쪽이 +, v_C 는 그 전류가 들어가는 판이 + */

/** 감쇠 계수 α, 고유각주파수 ω0, 근호 안의 값 d = α² − ω0², 임계저항 */
export function rlcNumbers(r: number, l: number, c: number) {
  const alpha = r / (2 * l);
  const w0 = 1 / Math.sqrt(l * c);
  return { alpha, w0, d: alpha * alpha - w0 * w0, critical: 2 * Math.sqrt(l / c) };
}

export type Damping = 'under' | 'critical' | 'over';
export function damping(r: number, l: number, c: number): Damping {
  const k = r / rlcNumbers(r, l, c).critical;
  return Math.abs(k - 1) < 1e-9 ? 'critical' : k < 1 ? 'under' : 'over';
}

/**
 * e^{−αt}·cosh(√d t) 와 e^{−αt}·sinh(√d t)/√d. d<0 이면 cos 과 sin 이 된다.
 * d t² 가 작은 임계 부근은 급수로 셈해 0/0 이 생기지 않는다.
 */
function kernel(alpha: number, d: number, t: number): readonly [number, number] {
  const x = d * t * t;
  if (Math.abs(x) < 1e-4) {
    const e = Math.exp(-alpha * t);
    return [e * (1 + x / 2 + (x * x) / 24), e * t * (1 + x / 6 + (x * x) / 120)];
  }
  const q = Math.sqrt(Math.abs(d));
  if (d < 0) {
    const e = Math.exp(-alpha * t);
    return [e * Math.cos(q * t), (e * Math.sin(q * t)) / q];
  }
  // 큰 t 에서 cosh 가 넘치지 않게 두 지수를 따로 곱한다
  const [a, b] = [Math.exp((q - alpha) * t), Math.exp((-q - alpha) * t)];
  return [(a + b) / 2, (a - b) / (2 * q)];
}

/** 전원이 없는 RLC 직렬에 처음 전압 v0, 처음 전류 i0 만 있을 때 */
export function rlcFree(r: number, l: number, c: number, v0: number, i0: number, t: number) {
  const { alpha, d } = rlcNumbers(r, l, c);
  const [C, S] = kernel(alpha, d, t);
  return { vC: v0 * C + (i0 / c + alpha * v0) * S, i: i0 * C - (alpha * i0 + v0 / l) * S };
}

/** 빈 회로에 직류 e 를 넣었을 때 */
export function rlcStep(e: number, r: number, l: number, c: number, t: number) {
  const free = rlcFree(r, l, c, -e, 0, t);
  return { i: free.i, vC: e + free.vC };
}

/** 특성방정식 L s² + R s + 1/C = 0 의 두 근 [실수부, 허수부] */
export function roots(r: number, l: number, c: number): readonly (readonly [number, number])[] {
  const { alpha, d } = rlcNumbers(r, l, c);
  const q = Math.sqrt(Math.abs(d));
  return d < 0 ? [[-alpha, q], [-alpha, -q]] : [[-alpha + q, 0], [-alpha - q, 0]];
}

/** RLC 직류에서 전원이 t 까지 준 일과 그것이 간 곳(J) */
export function rlcEnergy(e: number, r: number, l: number, c: number, t: number) {
  const { i, vC } = rlcStep(e, r, l, c, t);
  const source = e * c * vC;
  const cap = (c * vC * vC) / 2;
  const coil = (l * i * i) / 2;
  return { source, cap, coil, heat: source - cap - coil };
}

/**
 * v = sin(x + θ) 를 x = 0 에 넣는다(x = ωt, ω = 1 로 잡은 눈금). c 가 null 이면 콘덴서가 없는 RL 이다.
 * total = steady(정상분) + transient(과도분)
 */
export function acSwitch(r: number, l: number, c: number | null, theta: number, x: number) {
  const reactance = l - (c === null ? 0 : 1 / c);
  const im = 1 / Math.hypot(r, reactance);
  const phi = Math.atan2(reactance, r);
  const steady = im * Math.sin(x + theta - phi);
  const i0 = -im * Math.sin(theta - phi);
  let transient: number;
  if (c === null) transient = i0 * Math.exp((-r / l) * x);
  else {
    const v0 = (im / c) * Math.cos(theta - phi);
    transient = rlcFree(r, l, c, v0, i0, x).i;
  }
  return { im, phi, steady, transient, total: steady + transient };
}

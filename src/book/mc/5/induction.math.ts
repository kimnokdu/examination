/** 5-2절의 그림이 쓰는 식. 값은 모두 1상이고 전력만 3상 합이다. 그림과 시험이 같은 식을 본다. */
export type C = [number, number];
export const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
export const div = (a: C, b: C): C => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const abs = (a: C) => Math.hypot(a[0], a[1]);

/** 2차 값은 1차로 환산한 값이다 */
export interface Machine { V1: number; f: number; poles: number; r1: number; x1: number; r2: number; x2: number; g0: number; b0: number }
/** 그림의 모형: 선간 380 V(1상 220 V), 60 Hz, 4극 */
export const M: Machine = { V1: 220, f: 60, poles: 4, r1: 0.5, x1: 1, r2: 0.4, x2: 1, g0: 0.004, b0: 1 / 30 };

export const syncRpm = (m: Machine) => (120 * m.f) / m.poles;
/** 동기속도의 각속도 [rad/s] */
export const syncOmega = (m: Machine) => (2 * Math.PI * syncRpm(m)) / 60;
/** 기계적 출력을 대표하는 저항. s = 0 이면 끊긴 것(무한대) */
export const loadR = (s: number, r2: number) => (s === 0 ? Infinity : (r2 * (1 - s)) / s);

/** 등가회로(T형)를 푼다. V₁ 을 0° 로 둔다 */
export function circuit(s: number, m: Machine = M) {
  const Y2: C = s === 0 ? [0, 0] : div([1, 0], [m.r2 / s, m.x2]);
  const Y0: C = [m.g0, -m.b0];
  const Zp = div([1, 0], add(Y0, Y2));
  const I1 = div([m.V1, 0], add([m.r1, m.x1], Zp));
  const E1 = mul(I1, Zp);
  return { I1, E1, I2: mul(E1, Y2), I0: mul(E1, Y0) };
}

/** 3상 전력 [W]. P2 는 공극을 건너간 전력, Po 는 저항 R 에서 쓰는 전력과 같다 */
export function powers(s: number, m: Machine = M) {
  const c = circuit(s, m);
  const [i1, i2, e1] = [abs(c.I1), abs(c.I2), abs(c.E1)];
  const P1 = 3 * m.V1 * c.I1[0];
  const Pc1 = 3 * i1 ** 2 * m.r1;
  const Pi = 3 * e1 ** 2 * m.g0;
  const P2 = s === 0 ? 0 : (3 * i2 ** 2 * m.r2) / s;
  const Pc2 = 3 * i2 ** 2 * m.r2;
  const Po = s === 0 ? 0 : 3 * i2 ** 2 * loadR(s, m.r2);
  return { P1, Pc1, Pi, P2, Pc2, Po };
}

/** 화면에 적는 전력 [kW]. 적힌 수끼리 더해도 맞게, 남는 칸은 차로 적는다 */
export function shownPowers(s: number, m: Machine = M) {
  const p = powers(s, m);
  const k = (w: number) => Math.round(w / 10) / 100;
  const two = (x: number) => Math.round(x * 100) / 100;
  const [P1, Pc1, Pi, Pc2] = [k(p.P1), k(p.Pc1), k(p.Pi), k(p.Pc2)];
  const P2 = two(P1 - Pc1 - Pi);
  return { P1, Pc1, Pi, P2, Pc2, Po: two(P2 - Pc2) };
}

/** 2차 1상의 실제 값(환산하지 않음): 정지 때의 기전력과 저항, 누설리액턴스 */
export const ROTOR = { E2: 100, r2: 0.2, x2: 1, f1: 60 };
export type RotorView = 'real' | 'divided' | 'split';
/** 슬립 s 일 때 2차 회로. 어느 꼴이든 전류의 크기와 위상이 같다 */
export function rotor(s: number, view: RotorView) {
  const { E2, r2, x2, f1 } = ROTOR;
  const real = view === 'real';
  const E = real ? s * E2 : E2;
  const X = real ? s * x2 : x2;
  const R = view === 'split' ? loadR(s, r2) : 0;
  const Rs = view === 'divided' ? r2 / s : r2;
  return { E, X, Rs, R, f: real ? s * f1 : f1, I: E / Math.hypot(Rs + R, X), theta: (Math.atan2(X, Rs + R) * 180) / Math.PI };
}
/** 화면에 적는 수 */
export const num = (x: number) => String(Number(x.toFixed(Math.abs(x) < 1 ? 3 : Math.abs(x) < 10 ? 2 : 1)));

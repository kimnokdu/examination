/**
 * 직류발전기의 무부하 포화곡선과 여자 방식마다의 외부특성.
 * 그림에 쓰는 기계: 정격 100 V, 20 A. 전기자 저항은 브러시까지 합쳐 0.3 Ω. 회전수는 정격이 1.
 */
export const RA = 0.3;
export const RATED = { V: 100, I: 20 };
/** 잔류자기의 전압, 곧은 부분의 기울기(이 회전수의 임계저항), 포화가 시작되는 계자전류 */
export const RESIDUAL = 5;
export const SLOPE = 100;
const KNEE = 0.95;
/** 포화한 뒤에도 남는 기울기 */
const AIR = 10;
/** 전기자 전류 1 A 가 깎는 자속을 분권 계자전류로 바꾼 값 */
export const REACTION = 0.004;
/** 분권 계자저항. 무부하 전압은 이 저항의 선과 포화곡선이 만나는 점 */
export const RF = 50;

/** 무부하 포화곡선: 계자전류 i [A] → 유기기전력 [V]. 회전수에 비례한다 */
export function openEmf(i: number, speed = 1): number {
  if (i < 0) return speed * Math.max(0, RESIDUAL + SLOPE * i); // 거꾸로 흐르는 전류는 잔류자기를 깎는다
  const x = i;
  return speed * (RESIDUAL + AIR * x + ((SLOPE - AIR) * x) / (1 + (x / KNEE) ** 3) ** (1 / 3));
}
/** 계자저항이 r 일 때 전압이 자리 잡는 계자전류 */
export function settleCurrent(r: number, speed = 1): number {
  let [lo, hi] = [0, 20];
  for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (openEmf(m, speed) > r * m) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
/** 임계저항: 포화곡선의 곧은 부분의 기울기. 회전수에 비례한다 */
export const criticalResistance = (speed = 1) => SLOPE * speed;

/** 전압 확립의 길. L di/dt = E − R i 를 잘게 나누어 푼다. 때의 단위는 그림의 것(0~1 이 한 바퀴)이고 마지막에 거의 자리 잡는다 */
export function buildup(r: number, speed: number, reversed: boolean, n = 400): { t: number; i: number; e: number }[] {
  // 계자가 거꾸로 이어지면 잔류자기를 깎는 전류가 흘러 전압이 잔류전압보다 작아진다
  const emf = (i: number) => openEmf(reversed ? -i : i, speed);
  const out = [{ t: 0, i: 0, e: emf(0) }];
  let i = 0;
  const sub = 20;
  const k = 0.17; // 전체 시간에 곱하는 배율. 그림에서 다 자리 잡는 것이 보이게 골랐다
  for (let j = 1; j <= n; j++) { for (let s = 0; s < sub; s++) i += ((emf(i) - r * i) * k) / (n * sub); out.push({ t: j / n, i, e: emf(i) }); }
  return out;
}

export type Excitation = 'separate' | 'shunt' | 'series' | 'flat' | 'over' | 'differential';
const RS = 0.2;
/** 복권기의 직권 계자저항 */
const RC = 0.05;
const SERIES = 0.14;
/** 직권기의 전기자 반작용은 철이 포화할수록 커진다. 전류의 제곱에 비례한다고 놓았다 */
const SERIES_REACTION = 0.0022;
/** 복권은 외분권으로 셈한다: 직권 계자에 전기자 전류가 흐른다. */
/** 복권의 직권 계자 1 A 가 분권 계자전류로 몇 A 인가. 평복권은 정격에서 무부하 전압과 같도록 셈으로 정한다 */
const FIELD_I = settleCurrent(RF);
const own = (Ia: number, extra: number, shunt: (v: number) => number, r: number) => {
  // V + Ia r = E(계자)를 높은 쪽 전압에서 푼다. 운전하는 점은 무부하에서 이어지는 쪽이다
  const f = (v: number) => openEmf(shunt(v) + (extra - REACTION) * Ia) - Ia * r - v;
  let v = 170;
  if (f(v) > 0) return NaN;
  while (v > 0 && f(v) < 0) v -= 0.5;
  if (v <= 0) return f(0) > 0 ? 0 : NaN;
  let [lo, hi] = [v, v + 0.5];
  for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return lo;
};
const shuntField = (v: number) => v / RF;
/** 부하전류 I 에서 단자전압. 분권과 복권은 전기자 전류에 계자전류를 더한다. 답이 없으면 NaN */
function solve(kind: Excitation, I: number, extra: number): number {
  if (kind === 'separate') return openEmf(FIELD_I - REACTION * I) - RA * I;
  if (kind === 'series') return openEmf(SERIES * I - SERIES_REACTION * I * I) - (RA + RS) * I;
  let v = RATED.V;
  for (let k = 0; k < 30; k++) { const w = own(I + v / RF, extra, shuntField, kind === 'shunt' ? RA : RA + RC); if (!Number.isFinite(w)) return NaN; v = w; }
  return v;
}
/** 계자저항선과 포화곡선이 만나는 무부하 전압 */
export const V0 = settleCurrent(RF) * RF;
const FLAT = (() => { let [lo, hi] = [0, 0.3]; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (solve('flat', RATED.I, m) < solve('flat', 0, m)) lo = m; else hi = m; } return (lo + hi) / 2; })();
const EXTRA: Record<Excitation, number> = { separate: 0, shunt: 0, series: 0, flat: FLAT, over: FLAT * 1.6, differential: -FLAT * 0.27 };
export const terminalVoltage = (kind: Excitation, I: number) => solve(kind, I, EXTRA[kind]);
export const noLoad = (kind: Excitation) => (kind === 'series' ? RESIDUAL : terminalVoltage(kind, 0));
/** 전압변동률 [%] */
export const regulation = (v0: number, vn: number) => ((v0 - vn) / vn) * 100;

/** 분권과 복권발전기의 외부특성 전체: 부하저항을 줄여 단락까지. 단자전압을 매개로 하여 전류가 되돌아오는 길까지 그린다 */
export function shortingCurve(kind: 'shunt' | 'differential', n = 160): { I: number; V: number }[] {
  const extra = EXTRA[kind], r = kind === 'shunt' ? RA : RA + RC;
  const out: { I: number; V: number }[] = [];
  for (let k = 0; k <= n; k++) {
    const V = V0 * (1 - k / n);
    // openEmf(V/RF + (extra − REACTION)·Ia) − r·Ia = V 를 Ia 에 대해 푼다(왼쪽은 Ia 가 커지면 준다)
    let [lo, hi] = [0, 300];
    for (let j = 0; j < 50; j++) { const m = (lo + hi) / 2; if (openEmf(V / RF + (extra - REACTION) * m) - r * m > V) lo = m; else hi = m; }
    if (lo - V / RF >= 0) out.push({ I: lo - V / RF, V });
  }
  return out;
}

/** 전자유도의 셈. 코일의 축은 x 이고, 기전력과 전류는 오른손 엄지를 +x 로 세웠을 때 네 손가락이 감는 쪽이 + 다 */

/** 자석과 코일의 치수(그림의 눈금). half 는 자석 길이의 절반, radius 는 코일의 반지름, coil 은 코일이 있는 x */
export const MAGNET = { half: 0.8, radius: 0.3 };
export const COIL = { at: 0.9, radius: 0.78, len: 0.6, turns: 5, lead: 0.6 };
/** 자석이 오가는 자리: 코일에서 먼 곳과 끝이 코일 속에 들어간 곳 */
export const TRIP = { far: -1.5, deep: 0.5, period: 8 };

/** 자석 가운데가 x 일 때 코일 한 바퀴를 지나는 자속. 두 끝에 자극이 모인 자석으로 보고, 무한히 긴 자석이 다 지나갈 때를 1로 한다 */
export function magnetFlux(x: number, pole: 1 | -1 = 1): number {
  const f = (d: number) => d / Math.hypot(d, COIL.radius);
  const d = COIL.at - x;
  return (pole * (f(d + MAGNET.half) - f(d - MAGNET.half))) / 2;
}
/** 자석이 1 나아갈 때 자속의 변화 */
export function magnetFluxSlope(x: number, pole: 1 | -1 = 1): number {
  const g = (d: number) => COIL.radius ** 2 / Math.hypot(d, COIL.radius) ** 3;
  const d = COIL.at - x;
  return (pole * (g(d - MAGNET.half) - g(d + MAGNET.half))) / 2;
}
export type Phase = 'in' | 'deep' | 'out' | 'far';
/** 이보다 느리면 멈춘 것으로 본다(가장 빠를 때는 0.98) */
const STILL = 0.03;
/** 시각 t 의 자석: 넣고(앞 40%), 멈추고, 빼고(40%), 멈춘다 */
export function magnetTrip(t: number): { x: number; v: number; phase: Phase } {
  const u = (((t / TRIP.period) % 1) + 1) % 1;
  const span = TRIP.deep - TRIP.far;
  const go = (s: number) => ({ x: (span * (1 - Math.cos(Math.PI * s))) / 2, v: (span * Math.PI * Math.sin(Math.PI * s)) / (2 * 0.4 * TRIP.period) });
  const name = (x: number, v: number): Phase => (Math.abs(v) < STILL ? (x > (TRIP.far + TRIP.deep) / 2 ? 'deep' : 'far') : v > 0 ? 'in' : 'out');
  if (u < 0.4) { const g = go(u / 0.4); return { x: TRIP.far + g.x, v: g.v, phase: name(TRIP.far + g.x, g.v) }; }
  if (u < 0.5) return { x: TRIP.deep, v: 0, phase: 'deep' };
  if (u < 0.9) { const g = go((u - 0.5) / 0.4); return { x: TRIP.deep - g.x, v: -g.v, phase: name(TRIP.deep - g.x, -g.v) }; }
  return { x: TRIP.far, v: 0, phase: 'far' };
}
/** 패러데이의 법칙: 자석이 속도 v 로 움직일 때 한 바퀴의 기전력 −dΦ/dt */
export const magnetEmf = (x: number, v: number, pole: 1 | -1 = 1) => -magnetFluxSlope(x, pole) * v;
/** 코일의 전류 i 가 자석을 미는 힘(+x 가 +). 자계 속의 두 자극이 받는 힘을 더한 것 */
export function forceOnMagnet(x: number, i: number, pole: 1 | -1 = 1): number {
  const h = (s: number) => COIL.radius ** 2 / Math.hypot(s - COIL.at, COIL.radius) ** 3 / 2;
  return pole * i * (h(x + MAGNET.half) - h(x - MAGNET.half));
}

/** 자속과 기전력의 파형. 권수 100, 자속의 최댓값 10 mWb, 처음 주파수 10 Hz. 가로축은 처음 주기로 잰 0~1(0.1초) */
export const WAVE = { N: 100, flux: 0.01, f: 10 };
export type FluxShape = 'sine' | 'ramp';
/** 사다리꼴 파형에서 오르내리는 데 드는 때의 몫 */
export const RISE = 0.3;
/** 자속을 최댓값으로 나눈 값. k 는 주파수의 배수 */
export function fluxWave(shape: FluxShape, u: number, k: number): number {
  if (shape === 'sine') return Math.sin(2 * Math.PI * k * u);
  const w = (((k * u) % 1) + 1) % 1;
  if (w < RISE) return -1 + (2 * w) / RISE;
  if (w < 0.5) return 1;
  if (w < 0.5 + RISE) return 1 - (2 * (w - 0.5)) / RISE;
  return -1;
}
/** 기전력 e = −N dΦ/dt [V] */
export function emfWave(shape: FluxShape, u: number, k: number): number {
  const w = (((k * u) % 1) + 1) % 1;
  const slope = shape === 'sine' ? 2 * Math.PI * Math.cos(2 * Math.PI * k * u) : w < RISE ? 2 / RISE : w >= 0.5 && w < 0.5 + RISE ? -2 / RISE : 0;
  return -WAVE.N * WAVE.flux * WAVE.f * k * slope;
}

/** 반지름 a 인 원 속의 고른 자계(보는 쪽으로 나온다)가 변할 때 거리 r 의 전계 [V/m]. + 는 반시계 방향 */
export const swirlE = (r: number, a: number, dBdt: number) => (r <= a ? (-r * dBdt) / 2 : (-a * a * dBdt) / (2 * r));

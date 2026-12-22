/** 간이 등가회로(r1 무시): T = k·(r2/s) / ((r2/s)² + x²) */
export function inductionTorque(s: number, r2: number, x = 1, k = 1): number {
  if (s <= 0) return 0;
  const a = r2 / s;
  return (k * a) / (a * a + x * x);
}
export const maxTorqueSlip = (r2: number, x = 1) => r2 / x;
export const maxTorque = (x = 1, k = 1) => k / (2 * x);

/** 직류기 유기기전력 [V]. a 는 병렬회로수(중권 p, 파권 2) */
export const dcEmf = (p: number, Z: number, phi: number, N: number, a: number): number => (p * Z * phi * N) / (60 * a);
/** 전기자 도체 하나의 평균 기전력 [V] */
export const conductorEmf = (p: number, phi: number, N: number): number => (p * phi * N) / 60;
/** 축 토크 [N·m] */
export const shaftTorque = (kW: number, rpm: number): number => (9.55 * kW * 1000) / rpm;

/** 정격 전류(i = 1)의 속도를 1 로 한 속도. ra: 정격 전류에서 전기자 저항 강하의 비율 */
export const seriesSpeed = (i: number, ra = 0.1): number => (1 - ra * i) / ((1 - ra) * i);
export const shuntSpeed = (i: number, ra = 0.1): number => (1 - ra * i) / (1 - ra);

/** 동기속도 [rpm] */
export const syncSpeed = (f: number, p: number): number => (120 * f) / p;

/** 단락비 ks 인 비돌극 발전기(pu, 전기자 저항 무시)를 정격전류·지상 역률 pf 로 운전할 때 */
export function syncMachine(ks: number, pf = 0.8): { xs: number; e: number; regulation: number; pmax: number } {
  const xs = 1 / ks;
  const e = Math.hypot(1 + xs * Math.sqrt(1 - pf * pf), xs * pf);
  return { xs, e, regulation: e - 1, pmax: e / xs };
}

/** 여자를 그대로 두고 부하전류를 i(pu)로 했을 때의 단자전압(pu) */
export function terminalVoltage(ks: number, i: number, pf = 0.8): number {
  const { xs, e } = syncMachine(ks, pf);
  const sin = Math.sqrt(1 - pf * pf);
  return Math.sqrt(Math.max(0, e * e - (i * xs * pf) ** 2)) - i * xs * sin;
}

/** V결선 출력(단상 변압기 1대 용량 p1) */
export const openDeltaPower = (p1: number): number => Math.sqrt(3) * p1;

/** 유도전동기 2차 입력의 분배 */
export const inductionSplit = (p2: number, s: number): { copper: number; output: number } => ({ copper: s * p2, output: (1 - s) * p2 });

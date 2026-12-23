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

/** 무부하 포화곡선(정격 = 1). 계자전류 If 는 3상 단락 정격전류를 내는 계자전류의 배수이고, If = 단락비 ks 에서 정격전압이 된다.
 * 처음에는 직선(공극선)을 따라 오르다가 정격전압 가까이에서 휜다 */
export const openCircuitVoltage = (If: number, ks: number): number => {
  const u = If / ks;
  return (1.12 * u) / (1 + (1.12 ** 4 - 1) * u ** 4) ** 0.25;
};

/** 변압기 전압변동률 [%]: p cosθ 와 ±q sinθ(진상이면 −) */
export function regulationParts(p: number, q: number, pf: number, lead = false): { sin: number; res: number; react: number; eps: number } {
  const sin = Math.sqrt(1 - pf * pf);
  const [res, react] = [p * pf, (lead ? -1 : 1) * q * sin];
  return { sin, res, react, eps: res + react };
}

/** 최대효율이 되는 부하율 */
export const bestLoad = (iron: number, copper: number): number => Math.sqrt(iron / copper);
/** 부하율 m 에서의 효율 [%]. rated: 정격출력 [W] */
export const efficiency = (m: number, rated: number, iron: number, copper: number): number =>
  (100 * m * rated) / (m * rated + iron + m * m * copper);

/** 같은 크기의 두 전압이 deg 만큼 어긋났을 때의 차전압(전압 = 1) */
export const phaseGap = (deg: number): number => 2 * Math.sin((deg * Math.PI) / 360);

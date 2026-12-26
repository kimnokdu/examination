/** 4-2: 차폐각, 역섬락, 피뢰기의 제한전압 */

/** 가공지선 바로 아래 수직선과, 가공지선에서 바깥 전선을 잇는 선 사이의 각 [°]. across 는 수평 거리, down 은 높이 차 */
export const shieldAngle = (across: number, down: number) => (Math.atan2(across, down) * 180) / Math.PI;
/** 그림의 배치: 바깥 전선은 가운데에서 5 m, 가공지선 두 가닥은 3 m */
export const [OUTER, PAIR] = [5, 3];
export const shieldOf = (wires: 1 | 2, down: number) => shieldAngle(OUTER - (wires === 2 ? PAIR : 0), down);

/** 그림에 쓰는 예의 값: 탑으로 흘러드는 뇌전류 [kA], 애자련이 견디는 전압 [kV], 탑각 접지저항 [Ω] */
export const STRIKE = { current: 30, withstand: 800, plain: 40, buried: 10 } as const;
/** 탑의 전위 [kV] = 전류 [kA] × 접지저항 [Ω]. 탑의 임피던스와 옆 탑의 몫은 뺀 어림 */
export const towerPotential = (buried: boolean) => STRIKE.current * (buried ? STRIKE.buried : STRIKE.plain);
export const flashesOver = (buried: boolean) => towerPotential(buried) > STRIKE.withstand;

/** 진행파 ei 가 z1 으로 와서 피뢰기(전류 ia)와 z2 가 있는 점에 닿을 때 그 점의 전압 */
export const limitVoltage = (ei: number, ia: number, z1: number, z2 = Infinity) =>
  (z2 === Infinity ? 2 * ei - z1 * ia : (z2 / (z1 + z2)) * (2 * ei - z1 * ia));

/** 그림의 선로와 피뢰기(예의 값): 선로 400 Ω, 5 kA 에서 500 kV. 지수 25 는 산화아연 소자의 매우 가파른 특성을 본뜬 것 */
export const LINE = 400;
export const ARRESTER = { v: 500, i: 5, power: 25 } as const;
export type Element = 'zno' | 'linear';
/** 전압 v [kV]일 때 흐르는 전류 [kA] */
export const elementCurrent = (v: number, kind: Element) =>
  (kind === 'zno' ? ARRESTER.i * (v / ARRESTER.v) ** ARRESTER.power : v / (ARRESTER.v / ARRESTER.i));
export const elementVoltage = (i: number, kind: Element) =>
  (kind === 'zno' ? ARRESTER.v * (i / ARRESTER.i) ** (1 / ARRESTER.power) : i * (ARRESTER.v / ARRESTER.i));
/** 선로 끝(변압기 앞)에서 직선 2ei − Z i 와 소자의 특성이 만나는 점 */
export function operating(ei: number, kind: Element) {
  let [lo, hi] = [0, 2 * ei];
  for (let k = 0; k < 60; k++) {
    const v = (lo + hi) / 2;
    if (elementCurrent(v, kind) > (2 * ei - v) / LINE) hi = v; else lo = v;
  }
  return { v: lo, i: (2 * ei - lo) / LINE };
}
/** 154 kV 계통의 평소 대지전압 최댓값 [kV] */
export const NORMAL = (154 * Math.SQRT2) / Math.sqrt(3);

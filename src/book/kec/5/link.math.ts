/** 계통 연계(KEC 503)의 표와 그림의 보기 값을 셈한다 */

/** 표 503.2.1-1. max 는 그 줄에 드는 발전용량 합계[kVA]의 위끝, open 이면 그 값은 들지 않는다 */
export const SYNC = [
  { id: 'small', name: '0~500', max: 500, open: false, df: 0.3, dv: 10, angle: 20 },
  { id: 'middle', name: '500 초과~1,500', max: 1500, open: false, df: 0.2, dv: 5, angle: 15 },
  { id: 'large', name: '1,500 초과~20,000 미만', max: 20000, open: true, df: 0.1, dv: 3, angle: 10 },
] as const;
export type Band = (typeof SYNC)[number]['id'];

/** 발전용량 합계[kVA]가 드는 줄. 20,000 kVA 이상은 표에 없다 */
export const bandOf = (kva: number) => SYNC.find((b) => (b.open ? kva < b.max : kva <= b.max)) ?? null;

/** 세 가지 차를 한 줄과 견준다. 표의 값까지를 만족으로 읽었다(표에는 이하·미만이 없다) */
export function meets(band: Band, df: number, dv: number, angle: number) {
  const b = SYNC.find((x) => x.id === band)!;
  const each = { df: df <= b.df, dv: dv <= b.dv, angle: angle <= b.angle };
  return { ...each, all: each.df && each.dv && each.angle };
}

/** 계통 전압을 100 % 로 두고, 전압 차 dv[%]만큼 작고 위상각 angle[°] 앞선 전압과의 벡터 차[%] */
export function gapVoltage(dv: number, angle: number): number {
  const v = 100 - dv;
  const a = (angle * Math.PI) / 180;
  return Math.hypot(100 - v * Math.cos(a), v * Math.sin(a));
}

/** 503.2.1의 나: 한 사업장의 설비 용량 합계가 250 kVA 이상이면 감시·측정 장치 */
export const needsMeter = (kva: number) => kva >= 250;

/** 503.2.2의 나: 검출하면 교류출력을 멈추어야 하는 직류의 경계(최대 정격 출력전류의 0.5 %). 초과할 때다 */
export const dcLimit = (rated: number) => rated * 0.005;

/** 단순 병렬에서 역전력계전기를 생략할 수 있는 조건(503.2.4의 3). 모두 맞아야 한다 */
export function mayOmitReverseRelay(o: { renewable: boolean; sameSite: boolean; totalKw: number; contractKw: number; antiIsland: boolean }) {
  return o.renewable && o.sameSite && o.totalKw <= 50 && o.contractKw > o.totalKw && o.antiIsland;
}

/** 단독운전 그림의 보기: 부하는 저항으로 보아 정상 전압에서 40 kW */
export const LOAD_KW = 40;
export type Stage = 'normal' | 'island' | 'split' | 'reclose' | 'back';

/**
 * 장면마다 계통과 분산형전원이 내는 전력[kW], 부하가 받는 전력, 부하 쪽 선로의 전압[%].
 * 단독운전에서는 저항 부하가 분산형전원이 내는 만큼만 받으므로 전압이 제곱근의 비로 바뀐다(주파수와 무효전력은 뺀 단순화).
 */
export function island(stage: Stage, derKw: number) {
  const gridOn = stage === 'normal' || stage === 'reclose' || stage === 'back';
  const derOn = stage === 'normal' || stage === 'island' || stage === 'back';
  const grid = gridOn ? LOAD_KW - (derOn ? derKw : 0) : 0;
  const der = derOn ? derKw : 0;
  const load = grid + der;
  return { gridOn, derOn, grid, der, load, volt: Math.round(100 * Math.sqrt(load / LOAD_KW)) };
}

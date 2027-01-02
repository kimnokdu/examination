/** 태양광(KEC 521, 522), 풍력(531, 532), 연료전지(542)의 조건 */

/** 직렬군의 최대개방전압[V] = 모듈 하나의 개방전압 × 직렬 수 */
export const stringVoltage = (module: number, count: number) => module * count;
/** 울타리 등의 안전조치(521.1의 5)가 적힌 범위: 직류 750 V 초과 1,500 V 이하 */
export const fenceRange = (volt: number) => (volt > 1500 ? 'above' : volt > 750 ? 'in' : 'below');

/** 태양광 직류 전로의 아크 차단장치: 옥상·지붕·벽면 등에 시설하고 1,000 kW 를 넘을 때(1,000 kW 이하는 예외) */
export const needsArc = (kw: number) => kw > 1000;

export interface Turbine {
  /** 풍력터빈의 정격출력[kW] */
  kw: number;
  /** 풍력발전소의 용량[kVA] */
  plant: number;
  /** 시가지 등 인가가 밀집한 지역 */
  town: boolean;
}
/** 표 532.5-1. need 가 true 면 그 이상상태에서 자동정지장치를 둔다 */
export const STOPS: { what: string; when: string; need: (t: Turbine) => boolean }[] = [
  { what: '회전속도의 비정상 상승', when: '조건 없음', need: () => true },
  { what: '컷 아웃 풍속', when: '조건 없음', need: () => true },
  { what: '베어링 온도의 과도한 상승', when: '500 kW 이상(밀집 지역 100 kW 이상)', need: (t) => t.kw >= (t.town ? 100 : 500) },
  { what: '운전 중 나셀 진동의 증가', when: '밀집 지역의 10 kW 이상', need: (t) => t.town && t.kw >= 10 },
  { what: '유압·공기압·전원전압의 저하', when: '발전소 100 kVA 이상', need: (t) => t.plant >= 100 },
];

/** 500 kW 이상의 풍력터빈은 나셀 화재방호설비(531.3 다) */
export const needsFireGear = (kw: number) => kw >= 500;

/** 안전밸브의 분출압력 위끝[MPa] (542.1.3의 1 다). 하나뿐이고 가스 유입 자동정지장치가 있으면 1.03 배까지 */
export function valveLimits(max: number, count: 1 | 2, autoShut = false): number[] {
  if (count === 2) return [max, max * 1.03];
  return [autoShut ? max * 1.03 : max];
}

/** 연료전지를 자동 차단해야 하는 경우(542.3.2의 1) */
export const FAULTS = {
  over: '연료전지에 과전류가 생겼다',
  volt: '발전전압에 이상이 있거나, 연료가스 출구의 산소 또는 공기 출구의 연료가스 농도가 현저히 올랐다',
  heat: '연료전지의 온도가 현저하게 올랐다',
  burner: '개질기 버너에 이상이 생겼다(개질기를 쓰는 것)',
  fan: '화재·폭발 방지용 환기장치에 이상이 생겼다',
} as const;
export type Fault = keyof typeof FAULTS;

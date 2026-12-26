/** 6-2절의 셈: 유도원판형 계전기의 동작 시간과 원판, 고장에서 차단까지의 차례, 변류기 2차를 연 파형 */

export type Kind = 'inst' | 'definite' | 'inverse' | 'idmt';
export const KINDS: readonly { value: Kind; label: string }[] = [
  { value: 'inst', label: '순한시' }, { value: 'definite', label: '정한시' },
  { value: 'inverse', label: '반한시' }, { value: 'idmt', label: '반한시성 정한시' },
];
/** 순한시의 동작 시간(초). 대략의 값 */
export const INSTANT = 0.05;
/** 정한시를 레버 10에 둔 시간(초) */
export const DEFINITE = 2;
/** 토크가 전류의 제곱에 비례하는 모형의 상수. 레버 10, 탭 배수 2에서 8초 */
export const K = 24;
/** 이 배수부터 철심이 포화해 토크가 더 늘지 않는다고 본 모형 */
export const SATURATE = 5;

/** 탭 배수 m, 시간 레버 lever(1~10)일 때의 동작 시간(초). 동작하지 않으면 null */
export function opTime(m: number, lever: number, kind: Kind = 'idmt'): number | null {
  if (m <= 1) return null;
  if (kind === 'inst') return INSTANT;
  if (kind === 'definite') return (DEFINITE * lever) / 10;
  const x = kind === 'idmt' ? Math.min(m, SATURATE) : m;
  return (K * lever) / 10 / (x * x - 1);
}

/** 변류기 2차 전류와 탭 배수. ratio 는 1차 ÷ 2차(100/5 이면 20) */
export const secondary = (primary: number, ratio: number) => primary / ratio;
export const multiple = (primary: number, ratio: number, tap: number) => secondary(primary, ratio) / tap;

/** 레버 10에서 원판이 도는 각(도) */
export const FULL_TRAVEL = 240;
/** 고장이 난 지 t 초 뒤에 원판이 돈 각(도). 접점이 닿으면 멈춘다 */
export function travel(t: number, m: number, lever: number): number {
  const total = opTime(m, lever);
  if (total === null) return 0;
  return ((FULL_TRAVEL * lever) / 10) * Math.min(1, Math.max(0, t / total));
}
export const closed = (t: number, m: number, lever: number) => { const total = opTime(m, lever); return total !== null && t >= total - 1e-9; };

/**
 * 원판이 도는 방향(위에서 볼 때 반시계가 +). 이동자계는 셰이딩 코일이 없는 쪽에서 있는 쪽으로 간다.
 * 점은 [x, z] 이고 원판의 축은 원점을 지나는 y축이다.
 */
export function driveSense(plain: readonly [number, number], shaded: readonly [number, number]): 1 | -1 {
  // y 성분 = z₁x₂ − x₁z₂
  return plain[1] * shaded[0] - plain[0] * shaded[1] > 0 ? 1 : -1;
}
/** 두 자극의 자속. 셰이딩 코일이 있는 쪽이 lag(라디안)만큼 늦다 */
export const LAG = Math.PI / 3;
export const poleFlux = (angle: number) => ({ plain: Math.sin(angle), shaded: Math.sin(angle - LAG) });

/* 고장에서 차단까지 */

export const PATH = { ratio: 20, ctLabel: '100/5', tap: 4, lever: 10, load: 60, fault: 400 };
/** 고장이 나는 때(초), 차단기가 접점이 닫힌 뒤 여는 데 걸리는 시간(초), 그림 전체의 길이(초) */
export const FAULT_AT = 0.5;
export const BREAKER = 0.1;
export const SPAN = 2.5;

export interface PathState {
  fault: boolean;
  /** 1차와 2차 전류(A) */
  i1: number; i2: number;
  /** 원판이 접점까지 간 몫 0~1 */
  progress: number;
  contact: boolean;
  /** 트립코일에 전류가 흐른다 */
  coil: boolean;
  open: boolean;
}
export function pathState(t: number): PathState {
  const run = opTime(multiple(PATH.fault, PATH.ratio, PATH.tap), PATH.lever)!;
  const close = FAULT_AT + run;
  const fault = t >= FAULT_AT;
  const open = t >= close + BREAKER - 1e-9;
  const i1 = open ? 0 : fault ? PATH.fault : PATH.load;
  // 차단기가 열리면 전류가 없어 접점이 돌아가고, 차단기의 보조접점이 트립코일의 직류를 끊는다
  const contact = !open && t >= close - 1e-9;
  return { fault, i1, i2: secondary(i1, PATH.ratio), progress: open ? 0 : Math.min(1, Math.max(0, (t - FAULT_AT) / run)), contact, coil: contact, open };
}

/* 변류기 2차를 열었을 때 */

/** 닫혀 있을 때 자속의 최댓값(포화 자속 = 1). 여자에 쓰이는 전류가 아주 작다 */
export const CLOSED_FLUX = 0.06;
/** 열었을 때 1차 전류가 모두 여자전류가 되어 포화를 넘는 정도 */
export const DRIVE = 10;
/** 위상 a(라디안)에서 철심의 자속(포화 자속 = 1)과 2차 전압(dΦ/da) */
export function ctWave(a: number, open: boolean): { flux: number; volt: number } {
  if (!open) return { flux: CLOSED_FLUX * Math.sin(a), volt: CLOSED_FLUX * Math.cos(a) };
  const x = DRIVE * Math.sin(a);
  return { flux: Math.tanh(x), volt: (DRIVE * Math.cos(a)) / Math.cosh(x) ** 2 };
}

/* 화면의 때 */

/** [화면의 몫 0~1, 실제 초] 를 잇는 꺾은선. 짧은 구간을 화면에서 길게 보인다 */
export type Knots = readonly (readonly [number, number])[];
export function warp(q: number, knots: Knots): number {
  const i = Math.max(1, knots.findIndex(([x]) => q <= x));
  const [[x0, t0], [x1, t1]] = [knots[i - 1], knots[i]];
  return t0 + ((q - x0) / (x1 - x0)) * (t1 - t0);
}
/** 고장에서 차단까지 그림의 한 바퀴(화면의 초)와 때: 평상시 1.5, 원판 3, 접점 3, 차단 뒤 2 */
export const PATH_PERIOD = 9.5;
export const PATH_KNOTS: Knots = [[0, 0], [1.5 / 9.5, FAULT_AT], [4.5 / 9.5, FAULT_AT + 1], [7.5 / 9.5, FAULT_AT + 1 + BREAKER], [1, SPAN]];

/* 3D 의 화살표와 고리 */

/** 탭 배수 5에서의 자속 화살표와 전자력 화살표의 길이 */
export const FLUX_LEN = 0.82;
export const FORCE_LEN = 1.6;
/** 자속의 크기(포화값 = 1). 전류에 비례하다가 포화한다 */
export const fluxAmp = (m: number) => Math.min(m, SATURATE) / SATURATE;
export const fluxLen = (m: number) => FLUX_LEN * fluxAmp(m);
/** 원판을 돌리려는 전자력은 전류의 제곱에 비례한다 */
export const forceLen = (m: number) => FORCE_LEN * fluxAmp(m) ** 2;
/** 두 자극의 자리([x, z])와, 자극의 축을 가운데 둔 맴돌이전류 고리의 반지름(x, z 방향) */
export const POLES = { plain: [-0.27, 1.22], shaded: [0.27, 1.22] } as const;
export const EDDY = { rx: 0.4, rz: 0.29 };
/** 점 p 가 가운데 c 인 고리 안에 있는가 */
export const inEddy = (c: readonly [number, number], p: readonly [number, number]) => ((p[0] - c[0]) / EDDY.rx) ** 2 + ((p[1] - c[1]) / EDDY.rz) ** 2 < 1;

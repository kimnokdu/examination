/**
 * 다이오드 정류회로(이상적인 다이오드, 저항 부하). 3-3절의 위상제어도 여기의 값을 견줄 때 쓸 수 있다.
 * E 는 교류 실효값이며 1 로 둔다. 단상은 권선 전압(중간탭형은 한쪽 권선), 3상 반파는 상전압, 3상 전파는 선간전압이다.
 * wt 는 a상(단상은 권선) 전압 sin 의 위상(rad)
 */
export type DiodeRectifier = 'half' | 'center' | 'bridge' | 'three-half' | 'three-full';
const TAU = Math.PI * 2;
export const isThreePhase = (k: DiodeRectifier) => k === 'three-half' || k === 'three-full';

/** 전원 전압의 최댓값(E = 1). 3상 전파는 E 가 선간전압이라 상전압의 최댓값은 1/√3 배 */
export const sourcePeak = (k: DiodeRectifier) => (k === 'three-full' ? Math.SQRT2 / Math.sqrt(3) : Math.SQRT2);

/** 3상의 a·b·c 상전압 */
export const phaseVoltages = (k: DiodeRectifier, wt: number) => [0, 1, 2].map((i) => sourcePeak(k) * Math.sin(wt - (i * TAU) / 3));

const argMax = (v: readonly number[]) => v.indexOf(Math.max(...v));
const argMin = (v: readonly number[]) => v.indexOf(Math.min(...v));

/** 지금 전류가 흐르는 다이오드의 이름. 3상 전파는 위쪽이 D1·D3·D5, 아래쪽이 D4·D6·D2 (a·b·c 순) */
export function conducting(k: DiodeRectifier, wt: number): string[] {
  const e = sourcePeak(k) * Math.sin(wt);
  if (k === 'half') return e > 1e-9 ? ['D1'] : [];
  if (k === 'center') return Math.abs(e) <= 1e-9 ? [] : e > 0 ? ['D1'] : ['D2'];
  if (k === 'bridge') return Math.abs(e) <= 1e-9 ? [] : e > 0 ? ['D1', 'D2'] : ['D3', 'D4'];
  const v = phaseVoltages(k, wt);
  if (k === 'three-half') return [`D${argMax(v) + 1}`];
  return [['D1', 'D3', 'D5'][argMax(v)], ['D4', 'D6', 'D2'][argMin(v)]];
}

/** 부하에 걸리는 전압 e_d */
export function output(k: DiodeRectifier, wt: number): number {
  const e = sourcePeak(k) * Math.sin(wt);
  if (k === 'half') return Math.max(0, e);
  if (k === 'center' || k === 'bridge') return Math.abs(e);
  const v = phaseVoltages(k, wt);
  return k === 'three-half' ? Math.max(...v) : Math.max(...v) - Math.min(...v);
}

/** 다이오드 D1 의 애노드에서 캐소드를 뺀 전압. 막고 있을 때 − 이고 흐를 때 0 */
export function diodeOneVoltage(k: DiodeRectifier, wt: number): number {
  const e = sourcePeak(k) * Math.sin(wt);
  if (k === 'half') return e - Math.max(0, e);
  // 중간탭: 애노드는 +e, 캐소드는 |e|
  if (k === 'center') return e - Math.abs(e);
  // 브리지: 두 교류 단자를 ±e/2 로 두면 + 쪽 선은 |e|/2
  if (k === 'bridge') return (e - Math.abs(e)) / 2;
  const v = phaseVoltages(k, wt);
  return v[0] - Math.max(...v);
}

/** 한 주기의 평균(가운데 점 적분) */
export function mean(f: (wt: number) => number, n = 7200): number {
  let s = 0;
  for (let i = 0; i < n; i++) s += f(((i + 0.5) / n) * TAU);
  return s / n;
}

export interface Figures {
  /** 직류 평균값 E_d (E = 1) */
  average: number;
  /** 출력 전압의 실효값 */
  rms: number;
  /** 맥동률 = 교류분의 실효값 / 직류 평균값 */
  ripple: number;
  /** 정류효율 = 직류 전력 / 부하가 받는 전력 (저항 부하) */
  efficiency: number;
  /** 첨두역전압 (E = 1) */
  peakInverse: number;
  /** 전원 한 주기에 출력이 오르내리는 횟수 */
  pulses: number;
}
const PULSES: Record<DiodeRectifier, number> = { half: 1, center: 2, bridge: 2, 'three-half': 3, 'three-full': 6 };

export function figures(k: DiodeRectifier): Figures {
  const average = mean((w) => output(k, w));
  const rms = Math.sqrt(mean((w) => output(k, w) ** 2));
  let peakInverse = 0;
  for (let i = 0; i < 7200; i++) peakInverse = Math.max(peakInverse, -diodeOneVoltage(k, (i / 7200) * TAU));
  return { average, rms, ripple: Math.sqrt(rms ** 2 - average ** 2) / average, efficiency: (average / rms) ** 2, peakInverse, pulses: PULSES[k] };
}

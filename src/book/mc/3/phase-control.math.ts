/**
 * 사이리스터 위상제어 정류(이상적인 소자). E = 1: 단상은 권선, 3상 반파는 상전압, 3상 전파는 선간전압의 실효값.
 * wt 는 a상(단상은 권선) 전압 sin 의 위상(rad). 점호각 alpha 는 rad,
 * 단상은 전압이 0 에서 + 로 오르는 때, 3상은 다이오드라면 넘겨받을 때(a상은 wt = 30°)부터 잰다.
 * load 'L' 은 전류가 끊기지 않는 큰 인덕턴스(α > 90° 는 부하 쪽에 직류 전원이 있어야 한다).
 * 단상 반파의 'L' 은 환류 다이오드를 단 것이라 전압이 'R' 과 같다.
 */
export type Controlled = 'half' | 'full' | 'three-half' | 'three-full';
export type Load = 'R' | 'L';
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const mod = (x: number, m: number) => ((x % m) + m) % m;

/** 저항 부하에서 E_d 가 0 이 되는 점호각(도) */
export const ZERO_AT: Record<Controlled, number> = { half: 180, full: 180, 'three-half': 150, 'three-full': 120 };
/** 이 점호각(도)까지는 저항 부하에서도 전류가 끊기지 않아 R 과 L 의 식이 같다. 단상은 그런 구간이 없다 */
export const BOUNDARY: Record<Controlled, number> = { half: 0, full: 0, 'three-half': 30, 'three-full': 60 };

/** 사이리스터가 이어받은 전압(부하가 R 이라 끊기기 전). 한 토막 안의 위상각 theta 의 사인 */
function segment(kind: Controlled, wt: number, alpha: number): { theta: number; index: number } {
  if (kind === 'half') return { theta: mod(wt, TAU), index: 0 };
  const width = kind === 'full' ? Math.PI : kind === 'three-half' ? TAU / 3 : Math.PI / 3;
  const natural = kind === 'full' ? 0 : Math.PI / 6;
  const first = kind === 'three-full' ? Math.PI / 3 : natural;
  const x = wt - natural - alpha;
  return { theta: first + alpha + mod(x, width), index: mod(Math.floor(x / width), Math.round(TAU / width)) };
}

/** 부하에 걸리는 전압 e_d */
export function output(kind: Controlled, load: Load, wt: number, alpha: number): number {
  const { theta } = segment(kind, wt, alpha);
  const v = Math.SQRT2 * Math.sin(theta);
  if (kind === 'half') return theta >= alpha && theta <= Math.PI ? v : 0;
  return load === 'R' ? Math.max(0, v) : v;
}

const FULL_PAIRS = [['Th1', 'Th6'], ['Th1', 'Th2'], ['Th3', 'Th2'], ['Th3', 'Th4'], ['Th5', 'Th4'], ['Th5', 'Th6']];

/** 지금 전류가 흐르는 사이리스터 */
export function conductingThyristors(kind: Controlled, load: Load, wt: number, alpha: number): string[] {
  const { theta, index } = segment(kind, wt, alpha);
  if (kind === 'half') return output(kind, load, wt, alpha) > 1e-9 ? ['Th1'] : [];
  if (load === 'R' && Math.sin(theta) <= 1e-9) return [];
  if (kind === 'full') return index === 0 ? ['Th1', 'Th2'] : ['Th3', 'Th4'];
  if (kind === 'three-half') return [`Th${index + 1}`];
  return FULL_PAIRS[index];
}

/** 직류 평균값 E_d / E 의 식 */
export function average(kind: Controlled, load: Load, alphaDeg: number): number {
  const c = Math.cos(alphaDeg * DEG);
  const r = load === 'R';
  switch (kind) {
    case 'half': return (Math.SQRT2 / TAU) * (1 + c);
    case 'full': return (2 * Math.SQRT2 / Math.PI) * (r ? (1 + c) / 2 : c);
    case 'three-half': {
      const k = (3 * Math.sqrt(6)) / TAU;
      return r && alphaDeg > 30 ? (k / Math.sqrt(3)) * (1 + Math.cos((alphaDeg + 30) * DEG)) : k * c;
    }
    case 'three-full': {
      const k = (3 * Math.SQRT2) / Math.PI;
      return r && alphaDeg > 60 ? k * (1 + Math.cos((alphaDeg + 60) * DEG)) : k * c;
    }
  }
}

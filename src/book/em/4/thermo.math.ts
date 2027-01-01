/**
 * 열전현상 그림의 셈. 고리는 위가 금속 A, 아래가 금속 B 이고, 전류의 +1 은 화면의 시계 방향(위에서 오른쪽으로)이다.
 * 그러므로 +1 의 전류는 왼쪽 접점에서 B→A 로, 오른쪽 접점에서 A→B 로 건넌다.
 * 짝은 뜨거운 접점에서 전류가 B→A 로 건너는 것(구리가 A, 콘스탄탄이 B 인 짝)이다.
 */

/** 보기로 둔 제벡 계수(V/℃). 구리와 콘스탄탄의 대략값이며 온도에 따라 바뀌지 않는다고 본다 */
export const SEEBECK = 40e-6;
export const HOT = '#e8590c';
export const COLD = '#0c8599';

/** 열기전력(mV). 왼쪽 접점이 T1, 오른쪽이 T2. 양이면 전류가 시계 방향(+1) */
export const emf = (t1: number, t2: number) => SEEBECK * (t1 - t2) * 1000;

export type Heat = 'absorb' | 'release';
export type Dir = 1 | -1;
/** 펠티에: B→A 로 건너는 접점은 흡열, A→B 는 발열 */
export const peltier = (dir: Dir, side: 'left' | 'right'): Heat => ((side === 'left') === (dir > 0) ? 'absorb' : 'release');
/** 톰슨(구리처럼 계수가 양인 금속, 왼쪽 끝이 차갑다): 전류가 뜨거운 쪽으로 가면 흡열 */
export const thomson = (dir: Dir): Heat => (dir > 0 ? 'absorb' : 'release');
/** 줄열은 방향과 상관없이 발열 */
export const joule = (_dir: Dir): Heat => 'release';

/** 0(차가움)~1(뜨거움)의 색 */
export function tint(u: number): string {
  const k = Math.min(1, Math.max(0, u));
  const at = (c: string, i: number) => parseInt(c.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2].map((i) => Math.round(at(COLD, i) * (1 - k) + at(HOT, i) * k).toString(16).padStart(2, '0')).join('')}`;
}

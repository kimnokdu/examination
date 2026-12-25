/** 점·선·면 전하와 그것을 감싼 가우스면의 넓이, 전계, 그 곱. r 은 전하에서 면까지의 거리 [m] */
export type Source = 'point' | 'line' | 'sheet';

export const EPS0 = 8.8541878128e-12;
/** 점전하 1 nC, 선전하 1 nC/m, 면전하 1 nC/m² */
export const CHARGE = 1e-9;
/** 선전하를 감싼 원통의 길이 [m] */
export const LENGTH = 2;
/** 면전하를 감싼 원통의 밑면 반지름 [m] */
export const CAP = 0.8;

export function gauss(source: Source, r: number) {
  const q = CHARGE;
  const E = source === 'point' ? q / (4 * Math.PI * EPS0 * r * r) : source === 'line' ? q / (2 * Math.PI * EPS0 * r) : q / (2 * EPS0);
  /** 전기력선이 지나는 부분의 넓이 */
  const area = source === 'point' ? 4 * Math.PI * r * r : source === 'line' ? 2 * Math.PI * r * LENGTH : 2 * Math.PI * CAP * CAP;
  const enclosed = source === 'point' ? q : source === 'line' ? q * LENGTH : q * Math.PI * CAP * CAP;
  return { E, area, flux: E * area, enclosed };
}

/** r = 1 m 에서의 전계 화살표 길이(장면의 눈금) */
export const ARROW = 0.42;
/** 면을 따라 누운 가는 화살표의 길이. 방향만 나타내므로 언제나 같고, 가장 짧은 전계 화살표(선, 2 m)보다 길지 않다 */
export const THIN = 0.2;
/** 가는 화살표가 시작하는 자리(가우스면의 크기에 대한 비) */
export const THIN_FROM = 0.3;

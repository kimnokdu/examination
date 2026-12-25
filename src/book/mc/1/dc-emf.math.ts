/**
 * 직류기의 방향과 유기기전력. 이 장의 그림이 모두 이 약속을 쓴다.
 * 좌표는 화면의 (x 오른쪽, y 위, z 앞). N극은 왼쪽, S극은 오른쪽이라 자속밀도는 +x 쪽이고,
 * 전기자는 앞에서 보아 시계 반대 방향(축의 각속도가 +z 쪽)으로 돈다. 각은 x축에서 반시계로 잰 라디안.
 */
import { cross, type Vec } from '../../em/5/current.math';

export const TAU = 2 * Math.PI;
/** 탄소 브러시의 색. 어두운 화면에서도 바뀌지 않는다 */
export const CARBON = '#4b5160';
/** 코일 그림이 한 바퀴 도는 시간(초) */
export const TURN = 8;
export const FIELD: Vec = [1, 0, 0];
/** 전기자 둘레의 각 th 에 있는 도체의 자리와 속도의 방향. spin 이 −1 이면 시계 방향 */
export const conductorAt = (th: number): Vec => [Math.cos(th), Math.sin(th), 0];
export const conductorWay = (th: number, spin: 1 | -1 = 1): Vec => cross([0, 0, spin], conductorAt(th));
/** 도체의 기전력 v × B 의 z 성분을 가장 클 때와 견준 값. +는 앞쪽으로, −는 뒤쪽으로 */
export const conductorEmf = (th: number, spin: 1 | -1 = 1) => cross(conductorWay(th, spin), FIELD)[2];
/** 축 방향의 전류 i(+는 앞쪽)가 흐르는 도체가 받는 힘 l × B 의 방향과 크기 */
export const conductorForce = (i: number): Vec => cross([0, 0, i], FIELD);

/** 코일이 돈 각 phi(0 이면 도체 1이 맨 위). 도체 2는 맞은편에 있다 */
export const sideAngle = (phi: number, side: 1 | 2) => Math.PI / 2 + phi + (side === 2 ? Math.PI : 0);
/** 코일의 기전력. 도체 1에서 앞쪽으로 나오는 쪽이 +. 가장 클 때가 1 */
export const coilEmf = (phi: number) => (conductorEmf(sideAngle(phi, 1)) - conductorEmf(sideAngle(phi, 2))) / 2;
/** 왼쪽(N극 쪽) 브러시에 닿은 도체. 정류자편은 도체와 같은 각에서 반 바퀴씩 차지한다 */
export const leftSide = (phi: number): 1 | 2 => (Math.cos(sideAngle(phi, 1)) < 0 ? 1 : 2);
/** 왼쪽 브러시에서 본 전압. 정류자는 닿는 도체를 바꾸고, 슬립링은 늘 도체 1에 닿는다 */
export const brushEmf = (phi: number, kind: 'commutator' | 'rings') => (kind === 'rings' ? coilEmf(phi) : coilEmf(phi) * (leftSide(phi) === 1 ? 1 : -1));
/** 흐른 양: 전류(기전력에 비례)를 phi 0 부터 모은 값 */
export const coilCharge = (phi: number) => 1 - Math.cos(phi);
export const loadCharge = (phi: number, kind: 'commutator' | 'rings') => (kind === 'rings' ? coilCharge(phi) : 2 * Math.floor(phi / Math.PI) + 1 - Math.cos(((phi % Math.PI) + Math.PI) % Math.PI));

/** 둘레에 고르게 놓은 코일 n 개를 브러시 사이에 직렬로 이은 전압. 코일 하나의 최댓값이 1 */
export const seriesEmf = (phi: number, n: number) => { let s = 0; for (let k = 0; k < n; k++) s += Math.abs(Math.sin(phi - (k * Math.PI) / n)); return s; };
export const seriesMean = (n: number) => (2 * n) / Math.PI;
/** 가장 낮을 때와 가장 높을 때를 평균과 견준 값 */
export function rippleRange(n: number): [number, number] {
  let [lo, hi] = [Infinity, -Infinity];
  for (let i = 0; i <= 720; i++) { const v = seriesEmf((i / 720) * Math.PI, n) / seriesMean(n); lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return [lo, hi];
}

/** 유기기전력 E = pZφN / 60a. p 는 극수, a 는 병렬회로수, N 은 rpm */
export const inducedEmf = (p: number, Z: number, phi: number, N: number, a: number) => (p * Z * phi * N) / (60 * a);

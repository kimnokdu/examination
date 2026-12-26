import { sendingEnd } from './short-line.math';

/** 그림의 선로: 수전단 상전압 13.2 kV, 1선의 저항 10 Ω, 리액턴스 20 Ω */
export const ER = 13200;
export const R = 10;
export const X = 20;
/** 벡터의 눈금 [px/V]. 전압은 모두 같은 눈금(실제 비율) */
export const K = 0.0173;
export const ORIGIN = [22, 84] as const;

/** 그리는 차례: 0 E_r, 1 전류, 2 저항 강하, 3 리액턴스 강하, 4 E_s. 시계의 위상 0~1 에서 지금까지 몇 개를 그렸고 마지막 것이 얼마나 자랐는가 */
export function growth(phase: number): number[] {
  return [0, 1, 2, 3, 4].map((i) => Math.min(1, Math.max(0, (phase - i * 0.15) / 0.13)));
}

/** 화면 좌표(y 아래)의 점들 */
export function points(I: number, theta: number) {
  const t = (theta * Math.PI) / 180;
  const [c, s] = [Math.cos(t), Math.sin(t)];
  const [ox, oy] = ORIGIN;
  const at = (x: number, y: number) => [ox + x * K, oy - y * K] as const;
  const er = at(ER, 0);
  const ir = at(ER + I * R * c, -I * R * s);
  const es = at(ER + I * (R * c + X * s), I * (X * c - R * s));
  return { er, ir, es, ...sendingEnd(ER, I, R, X, theta) };
}

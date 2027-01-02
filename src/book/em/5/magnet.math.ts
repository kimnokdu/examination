/** 자석과 자기쌍극자(5-1). 좌표는 화면의 (x 오른쪽, y 위, z 앞) */
import type { Vec } from './current.math';

export const MU0 = 4e-7 * Math.PI;
/** 1/4πμ0. 점자극의 쿨롱의 법칙의 비례상수, 약 6.33e4 */
export const KM = 1 / (4 * Math.PI * MU0);

/** 점자극 사이의 힘. + 는 민다 */
export const poleForce = (m1: number, m2: number, r: number) => (KM * m1 * m2) / (r * r);
/** 점자극의 자계의 세기와 자위 */
export const poleField = (m: number, r: number) => (KM * m) / (r * r);
export const polePotential = (m: number, r: number) => (KM * m) / r;

/** 자기쌍극자모멘트 M [Wb·m], 거리 r, M 과의 각 th(라디안) */
export const dipoleU = (M: number, r: number, th: number) => (KM * M * Math.cos(th)) / (r * r);
export const dipoleHr = (M: number, r: number, th: number) => (2 * KM * M * Math.cos(th)) / r ** 3;
export const dipoleHt = (M: number, r: number, th: number) => (KM * M * Math.sin(th)) / r ** 3;

/** 평등 자계 H 속의 자석(각 deg). 토크의 크기와 위치에너지(90°가 0) */
export const torque = (M: number, H: number, deg: number) => M * H * Math.sin((deg * Math.PI) / 180);
export const energy = (M: number, H: number, deg: number) => -M * H * Math.cos((deg * Math.PI) / 180);

/** 그림과 글의 자석: 자극 3e-4 Wb, 길이 10 cm, 자계 1000 AT/m */
export const BAR = { m: 3e-4, l: 0.1, H: 1000 };
/** 화면에 적는 값. 팔 길이(cm)를 먼저 반올림하고 토크(mN·m)는 그 값에 힘 0.3 N 을 곱해, 보이는 수끼리 맞는다 */
export function barReadout(deg: number) {
  const rad = (deg * Math.PI) / 180;
  const F = BAR.m * BAR.H;
  const arm = Math.round(BAR.l * Math.sin(rad) * 1000) / 10;
  const W = Math.round(energy(BAR.m * BAR.l, BAR.H, deg) * 1e4) / 10;
  return { F: F.toFixed(2), arm: arm.toFixed(1), T: (F * arm * 10).toFixed(1), W: (W === 0 ? 0 : W).toFixed(1).replace('-', '−') };
}

/** 원판 판자석(세기 phi [Wb/m], 반지름 a)의 축 위 자위. x>0 이 N 면 쪽이다 */
export const sheetU = (phi: number, a: number, x: number) => (Math.sign(x) * phi * 2 * Math.PI * (1 - Math.abs(x) / Math.hypot(a, x))) / (4 * Math.PI * MU0);

/**
 * y = y0 인 네모면(x 는 ±a, z 는 ±c)에 자하가 고르게 있을 때 ∫ r̂/r² dA. 적분한 꼴 그대로다.
 * 면 위의 점은 아주 조금 비켜 셈한다.
 */
export function face([x, y, z]: Vec, y0: number, a: number, c: number): Vec {
  const Y = y - y0 || 1e-9;
  const out: Vec = [0, 0, 0];
  /** ln(v + R) 을 v 가 음수일 때도 자릿수를 잃지 않게 */
  const ln = (v: number, R: number, rest: number) => Math.log(v >= 0 ? v + R : rest / (R - v));
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const u = x - sx * a || 1e-9;
    const v = z - sz * c || 1e-9;
    const R = Math.hypot(u, Y, v);
    const s = sx * sz;
    out[0] -= s * ln(v, R, u * u + Y * Y);
    out[1] += s * Math.atan((u * v) / (Y * R));
    out[2] -= s * ln(u, R, v * v + Y * Y);
  }
  return out;
}

/** 곧게 자화된 막대자석 하나. y0 이 S 면, y1 이 N 면 */
export interface Bar { y0: number; y1: number }
/** 단면의 절반 */
export const HALF = { a: 0.36, c: 0.3 };
export const ONE: readonly Bar[] = [{ y0: -1, y1: 1 }];
/** 가운데를 잘라 0.6 만큼 벌린 두 자석 */
export const CUT: readonly Bar[] = [{ y0: 0.3, y1: 1.3 }, { y0: -1.3, y1: -0.3 }];
export const within = ([x, y, z]: Vec, bars: readonly Bar[]) => Math.abs(x) < HALF.a && Math.abs(z) < HALF.c && bars.some((b) => y > b.y0 && y < b.y1);

/** 자석의 자계 H. 단위는 자화의 세기를 μ0 로 나눈 값이 1 이다 */
export function barH(p: Vec, bars: readonly Bar[] = ONE): Vec {
  const sum: Vec = [0, 0, 0];
  for (const b of bars) {
    const n = face(p, b.y1, HALF.a, HALF.c);
    const s = face(p, b.y0, HALF.a, HALF.c);
    for (const i of [0, 1, 2]) sum[i] += (n[i] - s[i]) / (4 * Math.PI);
  }
  return sum;
}
/** B/μ0. 자석 밖에서는 H 와 같고, 속에서는 자화의 몫(+y, 크기 1)이 더해진다 */
export function barB(p: Vec, bars: readonly Bar[] = ONE): Vec {
  const H = barH(p, bars);
  return within(p, bars) ? [H[0], H[1] + 1, H[2]] : H;
}

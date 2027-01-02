/** 8-5 포인팅벡터와 전송선로. 좌표는 화면의 (x 오른쪽: 전원에서 부하로, y 위, z 앞) */
import { cross } from '../5/current.math';
import type { Vec } from '../5/current.math';

/** 나란한 두 전선: 축은 x, 높이는 y = ±HALF_GAP, 굵기의 반지름 WIRE */
export const HALF_GAP = 1.1;
export const WIRE = 0.09;
/** 저항이 있을 때 전선을 따라가는 전계(전선 겉). 그림에서 보이게 크게 잡았다 */
export const DROP = 1.8;

/** 단면(y, z)에서 전선의 전계. 위 전선이 sign, 아래 전선이 −sign 의 전하를 가진다 */
export function across(y: number, z: number, sign: 1 | -1): Vec {
  const [u, d] = [(y - HALF_GAP) ** 2 + z * z, (y + HALF_GAP) ** 2 + z * z];
  return [0, sign * ((y - HALF_GAP) / u - (y + HALF_GAP) / d), sign * (z / u - z / d)];
}
/** 전위의 모양. 위 전선의 겉에서 +1, 아래 전선의 겉에서 −1 에 가깝고 가운데 평면에서 0 */
export const level = (y: number, z: number) => Math.log(Math.hypot(y + HALF_GAP, z) / Math.hypot(y - HALF_GAP, z)) / Math.log((2 * HALF_GAP) / WIRE);

/**
 * 한 점의 E, H, P = E × H. 위 전선의 전류는 sign 쪽(+x)이고 아래는 거꾸로다.
 * lossy 면 전선을 따라가는 전계 E_x 가 더해진다. E_x 는 전류 쪽이고 두 전선 사이에서는 전위처럼 나뉜다
 */
export function fields(y: number, z: number, sign: 1 | -1, lossy: boolean): { E: Vec; H: Vec; P: Vec } {
  const e = across(y, z, sign);
  const H = cross([1, 0, 0], e);
  const E: Vec = [lossy ? sign * DROP * level(y, z) : 0, e[1], e[2]];
  return { E, H, P: cross(E, H) };
}

/** 전위가 c 인 선(곧 자력선)은 원이다. 가운데의 높이와 반지름 */
export function hCircle(c: number): { y: number; r: number } {
  const k = Math.exp(c);
  return { y: (HALF_GAP * (k * k + 1)) / (k * k - 1), r: (2 * HALF_GAP * k) / Math.abs(k * k - 1) };
}

/** 에너지가 가는 길: 단면의 점 (y, z) 에서 떠나 P 를 따라간다. 전선 겉에 닿으면 멈춘다 */
export function energyPath(y: number, z: number, lossy: boolean, x0: number, x1: number, step = 0.04): Vec[] {
  let p: Vec = [x0, y, z];
  const out: Vec[] = [p];
  for (let i = 0; i < 600 && p[0] < x1; i++) {
    const v = fields(p[1], p[2], 1, lossy).P;
    const n = Math.hypot(...v);
    const mid: Vec = [p[0] + (v[0] / n) * step / 2, p[1] + (v[1] / n) * step / 2, p[2] + (v[2] / n) * step / 2];
    const w = fields(mid[1], mid[2], 1, lossy).P;
    const m = Math.hypot(...w);
    p = [p[0] + (w[0] / m) * step, p[1] + (w[1] / m) * step, p[2] + (w[2] / m) * step];
    out.push(p);
    if (Math.hypot(Math.abs(p[1]) - HALF_GAP, p[2]) < WIRE) break;
  }
  return out;
}

/**
 * 분포정수 선로의 감쇠와 속도. R, L, C 는 그대로 두고 G 를 g = GL/(RC) 배로 둔다. w = ωL/R.
 * a 는 α 를 R√(C/L) 로, v 는 속도를 1/√(LC) 로 나눈 값
 */
export function spread(g: number, w: number): { a: number; v: number } {
  const [re, im] = [g - w * w, (1 + g) * w];
  const m = Math.hypot(re, im);
  const a = Math.sqrt((m + re) / 2);
  const b = Math.sqrt(Math.max(0, (m - re) / 2));
  return { a, v: w / b };
}

/** 반사계수(저항 부하)와 정재파비 */
export const reflection = (zl: number, z0: number) => (zl - z0) / (zl + z0);
export const swr = (gamma: number) => (1 + Math.abs(gamma)) / (1 - Math.abs(gamma));
/** 특성임피던스. 동축선은 안 도체의 바깥 반지름 a 와 바깥 도체의 안 반지름 b, 평행 도선은 중심 간격 D 와 반지름 a (D ≫ a) */
export const coaxZ = (eps: number, ratio: number) => (60 / Math.sqrt(eps)) * Math.log(ratio);
export const pairZ = (eps: number, ratio: number) => (120 / Math.sqrt(eps)) * Math.log(ratio);

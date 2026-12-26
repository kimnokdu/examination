import { bundleRadius } from '../../../visuals/math/pw';

/** 2-4 선로정수의 셈. 거리의 단위는 부르는 쪽에서 맞춘다(D 와 r 은 같은 단위) */
export const MU0 = 4e-7 * Math.PI;
/** H/m 를 mH/km 로: ×10³(mH) ×10³(km) */
const TO_MH_KM = 1e6;
/** 내부 인덕턴스 μ0/8π [mH/km] = 0.05 */
export const L_IN = (MU0 / (8 * Math.PI)) * TO_MH_KM;
/** 바깥 몫의 상용로그 계수 (μ0/2π)·ln10 [mH/km] = 0.4605 */
export const K_L = (MU0 / (2 * Math.PI)) * Math.LN10 * TO_MH_KM;
/** 1/(4πε0) = 9×10⁹ 로 본 2πε0/ln10 [μF/km] = 0.02413 */
export const K_C = (1 / (2 * 9e9) / Math.LN10) * 1e6 * 1e3;

export const inductance = (D: number, r: number) => L_IN + K_L * Math.log10(D / r);
export const capacitance = (D: number, r: number) => K_C / Math.log10(D / r);

/** 거리들의 기하평균 */
export const gmd = (...d: number[]) => Math.exp(d.reduce((s, v) => s + Math.log(v), 0) / d.length);

export type P2 = readonly [number, number];
export const dist = (p: P2, q: P2) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** 세 도체의 자리. 이웃한 두 선의 거리 D 는 그대로이고, 가운데 선을 deg 만큼 기울여 올리면 바깥 두 선이 모인다(0° 수평, 60° 정삼각형) */
export function places(D: number, deg: number): [P2, P2, P2] {
  const t = (deg * Math.PI) / 180;
  return [[-D * Math.cos(t), 0], [0, D * Math.sin(t)], [D * Math.cos(t), 0]];
}
export function spacing(D: number, deg: number) {
  const [a, b, c] = places(D, deg);
  const d = [dist(a, b), dist(b, c), dist(c, a)] as const;
  return { d, De: gmd(...d) };
}

/** 연가: k 번째 구간(0, 1, 2)에서 p 번째 상(0 a, 1 b, 2 c)이 앉는 자리(0 왼쪽, 1 가운데, 2 오른쪽) */
export const slot = (p: number, k: number, transposed: boolean) => (transposed ? (p + k) % 3 : p);
/** 수평 배치(간격 D)의 한 자리에서 다른 두 선까지 거리의 기하평균 */
export const slotDistance = (at: number, D: number) => (at === 1 ? D : Math.SQRT2 * D);
/** p 상의 세 구간 평균 인덕턴스 [mH/km]. 거리만 보고 어림한 값이며, 연가하면 ∛2·D 의 식과 꼭 같다 */
export const phaseInductance = (p: number, D: number, r: number, transposed: boolean) =>
  [0, 1, 2].reduce((s, k) => s + inductance(slotDistance(slot(p, k, transposed), D), r), 0) / 3;

/** 3상 작용정전용량 C_s + 3C_m, 단상 2선 C_s + 2C_m */
export const workingC = (cs: number, cm: number, phases: 1 | 3) => cs + (phases === 3 ? 3 : 2) * cm;

/** 충전전류 [A]: C [μF/km], 길이 [km], 선간전압 V [kV]. 걸리는 전압은 상전압 V/√3 */
export const chargingCurrent = (f: number, C: number, km: number, V: number) => 2 * Math.PI * f * C * 1e-6 * km * ((V * 1e3) / Math.sqrt(3));
/** 3상 충전용량 [kVA] = 3·E·I_c */
export const chargingPower = (f: number, C: number, km: number, V: number) => 3 * (V / Math.sqrt(3)) * chargingCurrent(f, C, km, V);

/** 복도체 선로의 정수 [mH/km, μF/km]. 소도체 반지름 r, 간격 s */
export function bundle(n: number, r: number, s: number, D: number) {
  const re = n === 1 ? r : bundleRadius(n, r, s);
  return { re, L: L_IN / n + K_L * Math.log10(D / re), C: capacitance(D, re) };
}

// ── 3D 그림의 전선 길 ─────────────────────────────

/** 자리의 가로 좌표, 전선 높이, 연가하는 곳에서 넘어가는 전선이 솟는 높이(그림 눈금) */
export const SLOT_X = [-0.9, 0, 0.9] as const;
export const WIRE_Y = 1.3;
export const OVER = 0.55;
/** 구간 셋의 경계(z). 앞(+z)에서 뒤(−z)로 간다 */
export const Z_EDGE = [3, 1, -1, -3] as const;
/** 자리를 바꾸는 토막의 반 길이 */
export const HALF = 0.4;

/** p 상의 전선 길 [x, y, z]. 두 선은 옆으로 한 칸 옮기고, 끝 자리에서 처음 자리로 가는 선은 위로 넘어간다 */
export function wirePath(p: number, transposed: boolean): [number, number, number][] {
  const out: [number, number, number][] = [[SLOT_X[slot(p, 0, transposed)], WIRE_Y, Z_EDGE[0]]];
  for (let k = 1; k <= 2; k++) {
    const from = SLOT_X[slot(p, k - 1, transposed)];
    const to = SLOT_X[slot(p, k, transposed)];
    const up = to < from ? OVER : 0;
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const e = u * u * (3 - 2 * u);
      out.push([from + (to - from) * e, WIRE_Y + up * Math.sin(Math.PI * u), Z_EDGE[k] + HALF * (1 - 2 * u)]);
    }
  }
  out.push([SLOT_X[slot(p, 2, transposed)], WIRE_Y, Z_EDGE[3]]);
  return out;
}

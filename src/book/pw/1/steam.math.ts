/** 1-4의 그림이 쓰는 셈: 물과 증기의 상태. 값은 steam.data.ts(IAPWS-IF97) */
import { ISOBAR, SAT } from './steam.data';

export type Pressure = keyof typeof ISOBAR;
export const CRITICAL = { p: 22.064, T: 373.95, s: 4.412, h: 2087.5 };
/** 1 kcal = 4.186 kJ */
export const KCAL = 4.186;
/** 1 kWh 를 kJ 와 kcal 로 */
export const KWH_KJ = 3600;
export const kwhKcal = (): number => KWH_KJ / KCAL;

type Row = readonly [number, number, number];
const rows = (p: Pressure): readonly Row[] => ISOBAR[p];
export const isSuper = (p: Pressure): boolean => Number(p) >= CRITICAL.p;

/** 온도 T [℃] 에서 포화수와 건포화증기의 엔트로피. 임계온도 위에서는 끝값 */
export function satAt(T: number): { f: number; g: number } {
  let i = 1;
  while (i < SAT.length - 1 && SAT[i][0] < T) i++;
  const [a, b] = [SAT[i - 1], SAT[i]];
  const u = Math.min(1, Math.max(0, (T - a[0]) / (b[0] - a[0])));
  return { f: a[1] + (b[1] - a[1]) * u, g: a[2] + (b[2] - a[2]) * u };
}

/** 압력 p 의 포화수와 건포화증기: [h, s, T]. 임계압력부터는 없다 */
export function saturated(p: Pressure): { f: Row; g: Row } | null {
  if (isSuper(p)) return null;
  const r = rows(p);
  // 온도가 같은 이웃한 두 줄이 포화수와 건포화증기다
  const i = r.findIndex((row, k) => k + 1 < r.length && r[k + 1][2] === row[2]);
  return { f: r[i], g: r[i + 1] };
}

export type Phase = 'water' | 'satWater' | 'wet' | 'satSteam' | 'super' | 'liquid' | 'critical' | 'dense';
export const PHASE_NAME: Record<Phase, string> = {
  water: '포화온도 아래의 물(압축수)', satWater: '포화수', wet: '습증기(물과 증기)', satSteam: '건포화증기', super: '과열증기', liquid: '물(압축수)', critical: '임계점', dense: '초임계 유체(물·증기의 구별 없음)',
};

/** 압력 p 에서 엔탈피 h 인 상태 */
export function stateAt(p: Pressure, h: number): { h: number; s: number; T: number; x: number | null; phase: Phase } {
  const r = rows(p);
  const hh = Math.min(r[r.length - 1][0], Math.max(r[0][0], h));
  let i = 1;
  while (i < r.length - 1 && r[i][0] < hh) i++;
  const [a, b] = [r[i - 1], r[i]];
  const u = (hh - a[0]) / (b[0] - a[0] || 1);
  const at = { h: hh, s: a[1] + (b[1] - a[1]) * u, T: a[2] + (b[2] - a[2]) * u };
  const sat = saturated(p);
  // 임계압력부터는 끓지 않는다. 압력과 온도가 둘 다 임계값을 넘어야 초임계다
  if (!sat) {
    if (p === '22.064' && Math.abs(at.T - CRITICAL.T) <= 0.3) return { ...at, x: null, phase: 'critical' };
    return { ...at, x: null, phase: at.T < CRITICAL.T ? 'liquid' : 'dense' };
  }
  const x = (hh - sat.f[0]) / (sat.g[0] - sat.f[0]);
  if (Math.abs(hh - sat.f[0]) < 0.5) return { ...at, x: 0, phase: 'satWater' };
  if (Math.abs(hh - sat.g[0]) < 0.5) return { ...at, x: 1, phase: 'satSteam' };
  if (x < 0) return { ...at, x: null, phase: 'water' };
  if (x > 1) return { ...at, x: null, phase: 'super' };
  return { ...at, x, phase: 'wet' };
}

/** 막대 끝: 20 ℃ 의 물에서 600 ℃ 까지 */
export function heatRange(p: Pressure): [number, number] {
  const r = rows(p);
  const top = r.find((row) => row[2] >= 600)!;
  return [r[0][0], top[0]];
}
/** 막대의 값 h 를 포화수·건포화증기 가까이에서 그 점에 붙인다 */
export function snap(p: Pressure, h: number, within = 30): number {
  const sat = saturated(p);
  // 임계압력에서는 임계점에 붙인다
  if (p === '22.064' && Math.abs(h - CRITICAL.h) <= within) return CRITICAL.h;
  if (!sat) return h;
  for (const [at] of [sat.f, sat.g]) if (Math.abs(h - at) <= within) return at;
  return h;
}

/** 압력 p 의 등압선에서 s 가 s0 와 s1 사이인 점들 [s, T]. 양 끝은 이웃한 두 점 사이에서 잇는다 */
export function isobarBetween(p: Pressure, s0: number, s1: number): [number, number][] {
  const r = rows(p);
  const T = (s: number) => {
    let i = 1;
    while (i < r.length - 1 && r[i][1] < s) i++;
    const [a, b] = [r[i - 1], r[i]];
    return a[2] + ((b[2] - a[2]) * (s - a[1])) / (b[1] - a[1] || 1);
  };
  const mid = r.filter((row) => row[1] > s0 + 1e-3 && row[1] < s1 - 1e-3).map((row): [number, number] => [row[1], row[2]]);
  return [[s0, T(s0)], ...mid, [s1, T(s1)]];
}

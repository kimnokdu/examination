/** 주파수응답의 셈. ω 는 rad/s, 각은 도 */
import { complex, divC, mulC, type Complex } from '../1/complex.math';

const DEG = 180 / Math.PI;
export const db = (mag: number) => 20 * Math.log10(mag);

/** 1차 지연 1/(1+jωτ) 의 크기와 위상 */
export const lag = (w: number, tau = 1) => ({ mag: 1 / Math.hypot(1, w * tau), deg: -Math.atan(w * tau) * DEG });

/** 정지 상태의 1차 지연 1/(1+s) 에 sin ωt 를 t = 0 부터 넣은 출력 */
export const sineOutput = (w: number, t: number) => steady(w, t) + (w / (1 + w * w)) * Math.exp(-t);
/** 그 가운데 남는 몫(정상상태) */
export function steady(w: number, t: number) {
  const g = lag(w);
  return g.mag * Math.sin(w * t + g.deg / DEG);
}

export type Element = 'lag1' | 'integ' | 'lag2' | 'dead';
/** 그림에서 쓰는 요소의 상수 */
export const LAG_K = 2;
export const LAG2_Z = 0.25;

/** 그림의 네 요소: 2/(1+jω), 1/jω, ω_n = 1·ζ = 0.25 인 2차 지연, T_d = 1 인 부동작. 위상은 ±180°에서 접지 않는다 */
export function response(el: Element, w: number): { mag: number; deg: number } {
  switch (el) {
    case 'lag1': return { mag: LAG_K * lag(w).mag, deg: lag(w).deg };
    case 'integ': return { mag: 1 / w, deg: -90 };
    case 'lag2': {
      const [re, im] = [1 - w * w, 2 * LAG2_Z * w];
      return { mag: 1 / Math.hypot(re, im), deg: -Math.atan2(im, re) * DEG };
    }
    case 'dead': return { mag: 1, deg: -w * DEG };
  }
}
export const toPoint = (g: { mag: number; deg: number }): Complex => complex(g.mag * Math.cos(g.deg / DEG), g.mag * Math.sin(g.deg / DEG));

/** K / {(jω)^n (1+jω)…} . lags 는 1차 지연의 개수이고 시정수는 1, 0.5 차례다 */
export const TAUS = [1, 0.5];
export function typed(n: number, lags: number, w: number): Complex {
  let g = complex(n === 0 ? 2 : 1);
  for (let i = 0; i < n; i++) g = divC(g, complex(0, w));
  for (let i = 0; i < lags; i++) g = divC(g, mulC(complex(1), complex(1, w * TAUS[i])));
  return g;
}
/** ω → 0 과 ω → ∞ 에서 점이 놓이는 각 */
export const startDeg = (n: number) => (n === 0 ? 0 : -90 * n);
export const endDeg = (n: number, lags: number) => -90 * (n + lags);

/** 보드선도의 꺾은선 어림. 꺾임주파수는 1 rad/s */
export type Factor = 'integ' | 'diff' | 'lag1' | 'lag2';
export function exactDb(f: Factor, w: number, zeta = 0.5) {
  if (f === 'integ') return -db(w);
  if (f === 'diff') return db(w);
  if (f === 'lag1') return db(lag(w).mag);
  return -db(Math.hypot(1 - w * w, 2 * zeta * w));
}
export function lineDb(f: Factor, w: number) {
  if (f === 'integ') return -db(w);
  if (f === 'diff') return db(w);
  return w <= 1 ? 0 : (f === 'lag1' ? -20 : -40) * Math.log10(w);
}

/** 표준 2차계 ω_n²/(s²+2ζω_n s+ω_n²) 의 |G(jω)|. u = ω/ω_n */
export const gain2 = (zeta: number, u: number) => 1 / Math.hypot(1 - u * u, 2 * zeta * u);
/** 공진정점과 공진주파수(ω_n 을 1로). ζ ≥ 1/√2 이면 꼭대기가 없다 */
export function resonance(zeta: number) {
  if (zeta <= 0 || zeta >= Math.SQRT1_2) return null;
  return { u: Math.sqrt(1 - 2 * zeta * zeta), peak: 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta)) };
}
/** 대역폭(ω_n 을 1로): |G| 가 1/√2 로 내려오는 곳 */
export function bandwidth(zeta: number) {
  const a = 1 - 2 * zeta * zeta;
  return Math.sqrt(a + Math.sqrt(a * a + 1));
}

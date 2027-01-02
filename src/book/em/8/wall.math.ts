/** 8-4 도체 속의 전자파와 경계의 반사·투과. 파는 x 를 따라 나아가고 경계는 x = 0, E 는 y 쪽이다 */
import { addC, angleDeg, complex, DEG, divC, magnitude, mulC, type Complex } from '../../cc/1/complex.math';

const [MU0, EPS0] = [4e-7 * Math.PI, 8.855e-12];

/** 주치(실수부가 0 이상)인 제곱근 */
export const sqrtC = (z: Complex): Complex => {
  const m = magnitude(z);
  const re = Math.sqrt((m + z.re) / 2);
  return { re, im: Math.sign(z.im || 1) * Math.sqrt(Math.max(0, (m - z.re) / 2)) };
};
/** 전파정수 γ = √(jωμ(σ + jωε)) = α + jβ */
export function gamma(f: number, sigma: number, epsS = 1, muS = 1): Complex {
  const w = 2 * Math.PI * f;
  return sqrtC(mulC(complex(0, w * MU0 * muS), complex(sigma, w * EPS0 * epsS)));
}
/** 고유임피던스 η = √(jωμ/(σ + jωε)) */
export function impedance(f: number, sigma: number, epsS = 1, muS = 1): Complex {
  const w = 2 * Math.PI * f;
  return sqrtC(divC(complex(0, w * MU0 * muS), complex(sigma, w * EPS0 * epsS)));
}
/** 좋은 도체의 침투깊이 */
export const depth = (f: number, sigma: number, muS = 1) => 1 / Math.sqrt(Math.PI * f * MU0 * muS * sigma);

/** 좋은 도체 속. x 는 침투깊이의 몇 배, wt 는 겉면의 H 가 가장 클 때부터 센 위상(라디안). 겉면의 최댓값이 1 */
export const insideH = (x: number, wt: number) => Math.exp(-x) * Math.cos(wt - x);
export const insideE = (x: number, wt: number) => Math.exp(-x) * Math.cos(wt - x + Math.PI / 4);

/** 둘째 매질. 첫째는 진공이고 둘 다 비자성이다. s 는 σ/ωε */
export type Medium = 'glass' | 'lossy' | 'metal' | 'pec';
export const MEDIA: Record<Medium, { name: string; eps: number; s: number }> = {
  glass: { name: '유전체', eps: 4, s: 0 },
  lossy: { name: '손실 매질', eps: 4, s: 1 },
  metal: { name: '도체', eps: 4, s: 20 },
  pec: { name: '완전 도체', eps: 1, s: Infinity },
};
export interface Wall {
  /** 전계의 반사계수 E_r/E_i 와 투과계수 E_tr/E_i */
  G: Complex; T: Complex;
  /** 둘째 매질의 η1/η2 (복소수). H_tr/H_i = T·k */
  k: Complex;
  /** 첫째 매질의 위상정수를 1 로 잡은 둘째 매질의 감쇠정수와 위상정수 */
  a: number; b: number;
}
export function wall(m: Medium): Wall {
  if (m === 'pec') return { G: complex(-1), T: complex(0), k: complex(0), a: Infinity, b: 0 };
  const { eps, s } = MEDIA[m];
  const k = sqrtC(complex(eps, -eps * s));
  const eta = divC(complex(1), k);
  const G = divC(addC(eta, complex(-1)), addC(eta, complex(1)));
  return { G, T: addC(G, complex(1)), k, a: -k.im, b: k.re };
}
/** 에너지 가운데 되돌아가는 몫과 경계를 넘는 몫 */
export const shares = (w: Wall) => { const back = magnitude(w.G) ** 2; return { back, through: 1 - back }; };

export type Which = 'E' | 'H';
const cos = (z: Complex, phase: number) => magnitude(z) * Math.cos(phase + angleDeg(z) * DEG);
/**
 * x 는 첫째 매질의 파장으로 잰 자리(왼쪽이 −), q 는 주기로 센 시각. 입사파의 최댓값이 1 이다.
 * H 는 E/η1 을 1 로 잰다. 왼쪽은 입사파 i 와 반사파 r, 오른쪽은 투과파 t
 */
export function waves(w: Wall, which: Which, x: number, q: number) {
  const wt = 2 * Math.PI * q;
  const bx = 2 * Math.PI * x;
  const sign = which === 'E' ? 1 : -1;
  const i = Math.cos(wt - bx);
  const r = sign * cos(w.G, wt + bx);
  const through = which === 'E' ? w.T : mulC(w.T, w.k);
  const t = w.a === Infinity ? 0 : Math.exp(-w.a * bx) * cos(through, wt - w.b * bx);
  return { i, r, left: i + r, t };
}
/** 왼쪽에서 합친 파의 최댓값(정재파의 모양) */
export function envelope(w: Wall, which: Which, x: number) {
  const sign = which === 'E' ? 1 : -1;
  const ph = 4 * Math.PI * x + angleDeg(w.G) * DEG;
  const m = sign * magnitude(w.G);
  return Math.hypot(1 + m * Math.cos(ph), m * Math.sin(ph));
}

/** 두 유전체(비자성)의 경계에 비스듬히 들어갈 때의 굴절각(도). 전반사이면 null */
export function snell(eps1: number, eps2: number, deg: number): number | null {
  const s = Math.sqrt(eps1 / eps2) * Math.sin(deg * DEG);
  return s > 1 + 1e-12 ? null : Math.asin(Math.min(1, s)) / DEG;
}

/** 나이퀴스트 선도의 셈. ω 는 rad/s, 각은 도 */
import { complex, divC, mulC, type Complex } from '../1/complex.math';

const DEG = 180 / Math.PI;

/** 그림 margin-measure 의 개루프: K / {s(1+s)(1+0.25s)} */
export const openLoop = (K: number, w: number): Complex => divC(complex(K), mulC(mulC(complex(0, w), complex(1, w)), complex(1, 0.25 * w)));
export const openMag = (K: number, w: number) => K / (w * Math.hypot(1, w) * Math.hypot(1, 0.25 * w));
export const openDeg = (w: number) => -90 - (Math.atan(w) + Math.atan(0.25 * w)) * DEG;

/** 크기가 내려가기만 하거나 위상이 내려가기만 하는 함수가 0을 지나는 ω */
function cross(f: (w: number) => number) {
  let [lo, hi] = [1e-4, 1e4];
  for (let i = 0; i < 100; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 0) lo = mid; else hi = mid; }
  return lo;
}
export function margins(K: number) {
  const wpc = cross((w) => openDeg(w) + 180);
  const wgc = cross((w) => openMag(K, w) - 1);
  const a = openMag(K, wpc);
  return { wpc, wgc, a, gm: 1 / a, gmDb: -20 * Math.log10(a), pm: 180 + openDeg(wgc) };
}

/** 여유의 값이 임계의 어느 쪽인가. 반올림 오차는 임계로 본다 */
export const sideOf = (v: number) => (Math.abs(v) < 1e-6 ? 0 : Math.sign(v));
/** 그림의 ②, ③ 글. a 는 ω_pc 에서의 |GH|, pm 은 도 */
export function marginNotes(a: number, pm: number) {
  const g = sideOf(a - 1);
  const p = sideOf(pm);
  return {
    gain: `② 음의 실수축을 지나는 점까지의 거리 a를 잰다. ${g < 0 ? '1/a배 키우면 −1에 닿는다.' : g === 0 ? '지금 −1 위에 있다. GM은 0 dB다.' : '이미 −1을 넘었다. 1/a배로 줄여야 닿는다. 그래서 GM이 음수다.'}`,
    phase: `③ 단위원과 만나는 점을 원점에서 본다. ${p > 0 ? '그 점이 −180°까지 시계 방향으로 더 돌 수 있는 각이 위상여유다.' : p === 0 ? '지금 −180° 위에 있다. 위상여유는 0이다.' : '이미 −180°를 지나쳤다. 지나친 각이 음의 위상여유다.'}`,
  };
}
/** 소수 한 자리. 0에 가까운 음수가 −0.0 으로 적히지 않게 한다 */
export const one = (v: number) => (Math.abs(v) < 0.05 ? 0 : v).toFixed(1);

/** 그림 nyquist-path 의 세 경우 */
export type Case = 'calm' | 'wild' | 'unstable';
export const CASES: Record<Case, { P: number; N: number; poles: number[]; G: (s: Complex) => Complex }> = {
  calm: { P: 0, N: 0, poles: [-1], G: (s) => quartic(2, s) },
  wild: { P: 0, N: 2, poles: [-1], G: (s) => quartic(8, s) },
  unstable: { P: 1, N: -1, poles: [1], G: (s) => divC(complex(3), complex(s.re - 1, s.im)) },
};
/** s 평면에 그리는 반원의 반지름. 실제 반원은 끝없이 크고, 그림에서는 오른쪽의 극점이 안에 들어오게만 잡는다 */
export const R = 2;
/** u = 0~1 에서 s 평면에 그리는 점. omegaAt 과 같은 차례로 돈다 */
export function contour(u: number): Complex {
  if (u < 0.4) return complex(0, (u / 0.4) * R);
  if (u <= 0.6) {
    const a = Math.PI / 2 - ((u - 0.4) / 0.2) * Math.PI;
    return complex(R * Math.cos(a), R * Math.sin(a));
  }
  return complex(0, -R + ((u - 0.6) / 0.4) * R);
}
/** K/(s+1)⁴ */
function quartic(K: number, s: Complex) {
  const d = complex(s.re + 1, s.im);
  const d2 = mulC(d, d);
  return divC(complex(K), mulC(d2, d2));
}

/**
 * 나이퀴스트 경로를 한 바퀴(u = 0~1) 도는 점. 0~0.4 는 허수축을 0에서 +∞ 로, 0.4~0.6 은 오른쪽의 큰 반원,
 * 0.6~1 은 −∞ 에서 0 으로. 큰 반원 위에서는 G 가 0이다
 */
export function omegaAt(u: number): number | null {
  if (u < 0.4) return Math.tan((u / 0.4) * (Math.PI / 2 - 1e-6));
  if (u > 0.6) return -Math.tan(((1 - u) / 0.4) * (Math.PI / 2 - 1e-6));
  return null;
}
export function imageAt(c: Case, u: number): Complex {
  const w = omegaAt(u);
  return w === null ? complex(0) : CASES[c].G(complex(0, w));
}
/** u 까지 가는 동안 −1 에서 G 로 그은 화살표가 시계 방향으로 돈 바퀴 수 */
export function turns(c: Case, u: number, n = 2000): number {
  let total = 0;
  let last = 0;
  for (let i = 0; i <= n; i++) {
    const z = imageAt(c, (u * i) / n);
    const a = Math.atan2(z.im, z.re + 1);
    if (i > 0) total += ((a - last + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    last = a;
  }
  return -total / (2 * Math.PI);
}

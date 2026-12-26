/** 루스표, 허위츠 행렬식, 다항식의 근. 계수는 높은 차수부터 적는다 */
import type { Complex } from '../1/complex.math';
import { complex, divC, mulC, addC } from '../1/complex.math';

/** 모든 근(Durand–Kerner). 겹친 근이 있으면 정밀도가 떨어진다 */
export function roots(c: readonly number[]): Complex[] {
  const m = c.map((v) => v / c[0]);
  const n = m.length - 1;
  const bound = 1 + Math.max(...m.map(Math.abs));
  let z = Array.from({ length: n }, (_, i) => complex(bound * 0.5 * Math.cos((2 * Math.PI * i) / n + 0.4), bound * 0.5 * Math.sin((2 * Math.PI * i) / n + 0.4)));
  for (let k = 0; k < 500; k++) {
    z = z.map((x, i) => {
      let p = complex(1);
      for (let j = 1; j <= n; j++) p = addC(mulC(p, x), complex(m[j]));
      let q = complex(1);
      z.forEach((y, j) => { if (j !== i) q = mulC(q, complex(x.re - y.re, x.im - y.im)); });
      if (q.re === 0 && q.im === 0) return x;
      const d = divC(p, q);
      return complex(x.re - d.re, x.im - d.im);
    });
  }
  return z;
}
export const rightRoots = (c: readonly number[]) => roots(c).filter((z) => z.re > 1e-6).length;

export interface Routh {
  /** rows[i] 는 s^(n−i) 행. 빈칸은 0 */
  rows: number[][];
  /** 첫 칸이 0이라 ε 으로 바꾼 행 */
  eps: number | null;
  /** 모두 0이라 보조방정식의 미분으로 바꾼 행 */
  zero: number | null;
}
export const EPS = 1e-7;

export function routh(c: readonly number[]): Routh {
  const n = c.length - 1;
  const width = Math.floor(n / 2) + 1;
  const row = (start: number) => Array.from({ length: width }, (_, j) => c[start + 2 * j] ?? 0);
  const rows = [row(0), row(1)];
  let eps: number | null = null;
  let zero: number | null = null;
  const fix = (i: number) => {
    if (rows[i].every((v) => Math.abs(v) < 1e-9)) {
      // 바로 위 행이 보조방정식 A(s) 다. s^p, s^(p−2), … 를 미분한다
      const p = n - i + 1;
      rows[i] = rows[i - 1].map((v, j) => v * Math.max(p - 2 * j, 0));
      zero = i;
    } else if (Math.abs(rows[i][0]) < 1e-9) {
      rows[i] = [EPS, ...rows[i].slice(1)];
      eps = i;
    }
  };
  fix(1);
  for (let i = 2; i <= n; i++) {
    const [a, b] = [rows[i - 2], rows[i - 1]];
    rows.push(Array.from({ length: width }, (_, j) => (j + 1 < width ? (b[0] * a[j + 1] - a[0] * b[j + 1]) / b[0] : 0)));
    fix(i);
  }
  return { rows, eps, zero };
}
export const firstColumn = (c: readonly number[]) => routh(c).rows.map((r) => r[0]);
/** 첫 열의 부호가 바뀐 횟수 */
export const signChanges = (col: readonly number[]) => col.reduce((k, v, i) => k + (i > 0 && v * col[i - 1] < 0 ? 1 : 0), 0);

/** 허위츠의 주 행렬식 D1 … Dn. c[0] 는 양수여야 한다 */
export function hurwitz(c: readonly number[]): number[] {
  const n = c.length - 1;
  const h = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => c[2 * j - i + 1] ?? 0));
  const det = (m: number[][]): number => (m.length === 1 ? m[0][0] : m[0].reduce((s, v, j) => s + (v === 0 ? 0 : (j % 2 ? -v : v) * det(m.slice(1).map((r) => r.filter((_, k) => k !== j)))), 0));
  return h.map((_, k) => det(h.slice(0, k + 1).map((r) => r.slice(0, k + 1))));
}

/** 그림 root-move 의 특성방정식: s(s+1)(s+4) + K = 0 */
export const moving = (K: number) => [1, 5, 4, K];
/** 그 루스표의 첫 열. 임계에서 0인 칸을 보조방정식의 값으로 바꾸기 전의 참값이다 */
export const movingColumn = (K: number) => [1, 5, (20 - K) / 5, K];
/** 그때의 임계 이득과 진동 각주파수 */
export const CRITICAL = { K: 20, w: 2 };

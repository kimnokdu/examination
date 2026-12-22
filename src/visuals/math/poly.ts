export interface Complex { re: number; im: number }

/** s³ + a·s² + b·s + c = 0 의 세 근. 실근 하나를 이분법으로 찾고 나머지는 2차식으로 푼다. */
export function cubicRoots(a: number, b: number, c: number): [Complex, Complex, Complex] {
  const f = (x: number) => ((x + a) * x + b) * x + c;
  let hi = 1 + Math.max(Math.abs(a), Math.abs(b), Math.abs(c)); // 모든 근의 절댓값보다 크다
  let lo = -hi;
  for (let i = 0; i < 200; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0) hi = m; else lo = m;
  }
  const r = (lo + hi) / 2;
  const p = a + r;
  const q = b + p * r;
  const d = p * p - 4 * q;
  if (d >= 0) {
    const e = Math.sqrt(d);
    return [{ re: r, im: 0 }, { re: (-p + e) / 2, im: 0 }, { re: (-p - e) / 2, im: 0 }];
  }
  const w = Math.sqrt(-d) / 2;
  return [{ re: r, im: 0 }, { re: -p / 2, im: w }, { re: -p / 2, im: -w }];
}

/** s³ + a2·s² + a1·s + a0 의 루스표 1열 */
export const routhColumn = (a2: number, a1: number, a0: number): [number, number, number, number] => [1, a2, (a2 * a1 - a0) / a2, a0];

/** 0 을 빼고 이웃한 값의 부호가 바뀌는 횟수 */
export const signChanges = (col: readonly number[]): number =>
  col.filter((v) => Math.abs(v) > 1e-9).reduce((n, v, i, a) => n + (i > 0 && v * a[i - 1] < 0 ? 1 : 0), 0);

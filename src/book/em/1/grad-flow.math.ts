/** 언덕의 높이 h(x, y) = 12 − x² − 2y² [m] 와 그 기울기, 물이 가장 가파른 쪽으로 흘러내리는 길 */
export const height = (x: number, y: number) => 12 - x * x - 2 * y * y;
export const grad = (x: number, y: number): [number, number] => [-2 * x || 0, -4 * y || 0];
/** dx/dt = −grad h 를 푼 것. (x0, y0) 를 지난 물방울이 t 뒤에 있는 곳 */
export const slide = (x0: number, y0: number, t: number): [number, number] => [x0 * Math.exp(2 * t), y0 * Math.exp(4 * t)];
/** 높이가 같은 타원 x² + 2y² = c 의 두 반지름 */
export const contour = (c: number): [number, number] => [Math.sqrt(c), Math.sqrt(c / 2)];
/** 물방울이 처음 작은 타원 x² + 2y² = 0.04 에서 떠나 x² + 2y² = 9 에 닿기까지의 시간 */
export function reach(x0: number, y0: number): number {
  let [lo, hi] = [0, 3];
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    const [x, y] = slide(x0, y0, m);
    if (x * x + 2 * y * y > 9) hi = m; else lo = m;
  }
  return lo;
}
export const SPRINGS: [number, number][] = Array.from({ length: 12 }, (_, i) => {
  const a = ((i + 0.5) * Math.PI) / 6;
  return [0.2 * Math.cos(a), (0.2 / Math.SQRT2) * Math.sin(a)];
});

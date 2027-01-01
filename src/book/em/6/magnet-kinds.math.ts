/**
 * 다섯 가지 자성체의 원자 자석 배열. 6칸 × 4줄, 외부 자계는 +x.
 * 벡터의 길이는 원자 자석의 세기이고, h(0~1)는 외부 자계의 세기다. 상자성·반자성의 변화는 크게 늘린 모형이다.
 */
export type Kind = 'dia' | 'para' | 'ferro' | 'anti' | 'ferri';
export const COLS = 6;
export const ROWS = 4;

/** 상자성의 처음 방향. 절반과 그 반대를 짝지어 합이 0 이다 */
const HALF = [15, 130, 250, 80, 200, 320, 55, 165, 285, 100, 230, 350];
const ANGLES = [...HALF, ...HALF.map((a) => a + 180).reverse()];

export function moments(kind: Kind, h: number): [number, number][] {
  return Array.from({ length: COLS * ROWS }, (_, n) => {
    const [i, j] = [n % COLS, Math.floor(n / COLS)];
    if (kind === 'dia') return [-0.35 * h, 0];
    if (kind === 'para') {
      const a = (ANGLES[n] * Math.PI) / 180;
      const [x, y] = [Math.cos(a) + 0.35 * h, Math.sin(a)];
      const len = Math.hypot(x, y);
      return [x / len, y / len];
    }
    if (kind === 'ferro') {
      // 위 두 줄은 처음부터 자계 쪽이다. 아래 두 줄은 왼쪽 칸부터 넘어온다
      const flipped = j < 2 || i < Math.round(Math.min(1, h / 0.6) * COLS);
      return [flipped ? 1 : -1, 0];
    }
    const up = (i + j) % 2 === 0;
    const size = up || kind === 'anti' ? 1 : 0.45;
    return [up ? size : -size, 0];
  });
}

/** 원자 자석의 자계 방향 성분의 평균. 1 이면 모두 나란하다 */
export function net(kind: Kind, h: number): number {
  const v = moments(kind, h).reduce((s, [x]) => s + x, 0) / (COLS * ROWS);
  return Math.abs(v) < 1e-9 ? 0 : v;
}

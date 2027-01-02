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

/** 작은 세 가지가 자계 100%에서 기우는(생기는) 정도. 실제 비율이 아니고 차례만 뜻이 있다 */
const DIA = 0.07;
const ANTI = 0.08;
const PARA = 0.24;

/** (x, y) 를 길이 1 로 */
const unit = (x: number, y: number): [number, number] => {
  const len = Math.hypot(x, y);
  return [x / len, y / len];
};

export function moments(kind: Kind, h: number): [number, number][] {
  return Array.from({ length: COLS * ROWS }, (_, n) => {
    const [i, j] = [n % COLS, Math.floor(n / COLS)];
    if (kind === 'dia') return [-DIA * h, 0];
    if (kind === 'para') {
      const a = (ANGLES[n] * Math.PI) / 180;
      return unit(Math.cos(a) + PARA * h, Math.sin(a));
    }
    // 반강자성은 자계와 직각인 방향으로 늘어선 것을 그린다. 자계 쪽으로 조금 기운다
    if (kind === 'anti') return unit(ANTI * h, (i + j) % 2 === 0 ? 1 : -1);
    // 강자성과 페리는 위 두 줄이 처음부터 자계 쪽인 자구다. 아래 자구는 왼쪽 칸부터 넘어온다
    const turned = j < 2 || i < Math.round(Math.min(1, h / 0.6) * COLS) ? 1 : -1;
    if (kind === 'ferro') return [turned, 0];
    return [(i + j) % 2 === 0 ? turned : -0.45 * turned, 0];
  });
}

/** 원자 자석의 자계 방향 성분의 평균. 1 이면 모두 나란하다 */
export function net(kind: Kind, h: number): number {
  const v = moments(kind, h).reduce((s, [x]) => s + x, 0) / (COLS * ROWS);
  return Math.abs(v) < 1e-9 ? 0 : v;
}

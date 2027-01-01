/**
 * 안쪽 도체가 V0, 바깥 도체가 0 V 일 때의 라플라스 풀이를 세 모양으로. u 는 안쪽(0)에서 바깥(1)까지의 자리,
 * k = b/a. 전위는 V0 로, 전계는 V0/(b − a) 로 나눈 값이다.
 */
export const SHAPES = ['plate', 'rod', 'ball'] as const;
export type Shape = (typeof SHAPES)[number];

export function volt(shape: Shape, u: number, k: number): number {
  const r = 1 + u * (k - 1); // r / a
  if (shape === 'plate') return 1 - u;
  return shape === 'rod' ? Math.log(k / r) / Math.log(k) : (k - r) / (r * (k - 1));
}
export function field(shape: Shape, u: number, k: number): number {
  const r = 1 + u * (k - 1);
  if (shape === 'plate') return 1;
  return shape === 'rod' ? (k - 1) / (r * Math.log(k)) : k / (r * r);
}

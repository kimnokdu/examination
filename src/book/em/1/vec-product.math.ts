/** 두 벡터의 곱. A 는 x 축을 따라 눕고, B 는 xy 평면에서 A 로부터 시계 반대로 theta(도)만큼 돌아 있다 */
export type Vec = [number, number, number];
export const A: Vec = [2, 0, 0];
export const bVec = (b: number, theta: number): Vec => {
  const a = (theta * Math.PI) / 180;
  // 직각에서 남는 1e-17 같은 찌꺼기를 지운다
  const clean = (v: number) => (Math.abs(v) < 1e-9 ? 0 : v);
  return [clean(b * Math.cos(a)), clean(b * Math.sin(a)), 0];
};
export const dot = (p: Vec, q: Vec) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross = (p: Vec, q: Vec): Vec => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const size = (p: Vec) => Math.hypot(...p);

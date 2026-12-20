/** 간이 등가회로(r1 무시): T = k·(r2/s) / ((r2/s)² + x²) */
export function inductionTorque(s: number, r2: number, x = 1, k = 1): number {
  if (s <= 0) return 0;
  const a = r2 / s;
  return (k * a) / (a * a + x * x);
}
export const maxTorqueSlip = (r2: number, x = 1) => r2 / x;
export const maxTorque = (x = 1, k = 1) => k / (2 * x);

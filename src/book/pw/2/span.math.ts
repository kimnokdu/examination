export function span(S: number, T: number, W = 12) {
  const D = (W * S * S) / (8 * T);
  return { D, extra: (8 * D * D) / (3 * S), pull: Math.hypot(T, (W * S) / 2) };
}
export const displacement = (u: number, n: number) => Math.sin(n * Math.PI * u);

export function chain(r: number, first: boolean, phase: number) {
  const a = first ? 1 + r / 4 : 1;
  const d = first ? 1 : 1 + r / 4;
  // 출력에 4 Ω, 출력 전압 최댓값 4 V
  const v = 4 * Math.cos(2 * Math.PI * phase);
  return { a, b: r, c: 0.25, d, v, input: (a + r / 4) * v };
}
export const sumKind = (left: boolean, right: boolean) => (left ? (right ? 'Z' : 'h') : right ? 'g' : 'Y');

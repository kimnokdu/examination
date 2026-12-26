/** 저압 가공전선과 건조물 상부 조영재 사이의 간격[m](KEC 332.11의 1 나, 표 332.11-1) */
export const WIRE_KINDS = ['insulated', 'guarded', 'cable'] as const;
export type WireKind = (typeof WIRE_KINDS)[number];
/** insulated: 일반, guarded: 사람이 쉽게 접촉할 우려가 없도록 시설, cable: 고압·특고압 절연전선이나 케이블 */
export const GAP: Record<WireKind, { above: number; side: number }> = {
  insulated: { above: 2, side: 1.2 }, guarded: { above: 2, side: 0.8 }, cable: { above: 1, side: 0.4 },
};
export type Where = 'above' | 'side';
export const enough = (kind: WireKind, where: Where, d: number) => d >= GAP[kind][where] - 1e-9;

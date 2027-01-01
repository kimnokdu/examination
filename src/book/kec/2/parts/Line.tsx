/** 전선 식별색(KEC 121.2)으로 그린 선. 검은 선은 어두운 화면에서도 보이게 테를 두른다. 색과 함께 이름을 꼭 적는다 */
const COLORS = {
  L1: 'var(--wire-brown)', L2: 'var(--wire-black)', L3: 'var(--wire-gray)', N: 'var(--wire-blue)',
  PE: 'var(--wire-green)', PEN: 'var(--wire-green)',
} as const;
export type LineKind = keyof typeof COLORS;

export function Line({ kind, d, width = 3 }: { kind: LineKind; d: string; width?: number }) {
  return (
    <g fill="none" strokeLinejoin="round">
      {kind === 'L2' && <path d={d} stroke="var(--muted)" strokeWidth={width + 2} />}
      <path d={d} stroke={COLORS[kind]} strokeWidth={width} />
      {(kind === 'PE' || kind === 'PEN') && <path d={d} stroke="var(--wire-yellow)" strokeWidth={width} strokeDasharray="7 7" />}
    </g>
  );
}

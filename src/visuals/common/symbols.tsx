import type { ReactNode } from 'react';
import { svgSub } from './sub';

export type Pt = readonly [number, number];
const line = (pts: readonly Pt[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

/** 회로 기호의 모양. 왼쪽 끝 (0, 0) 에서 오른쪽 끝 (len, 0) 까지 */
const SHAPES = {
  /** 저항 */
  R: (len: number) => {
    const w = (len - 16) / 6;
    return line([[0, 0], [8, 0], ...Array.from({ length: 6 }, (_, i): Pt => [8 + w * (i + 0.5), i % 2 ? 7 : -7]), [len - 8, 0], [len, 0]]);
  },
  /** 코일 */
  L: (len: number) => { const w = (len - 16) / 4; return `M0 0L8 0${`a${w / 2} ${w / 2} 0 0 1 ${w} 0`.repeat(4)}L${len} 0`; },
  /** 콘덴서 */
  C: (len: number) => { const c = len / 2; return `M0 0L${c - 3} 0M${c - 3} -10L${c - 3} 10M${c + 3} -10L${c + 3} 10M${c + 3} 0L${len} 0`; },
  /** 전지: 긴 쪽(왼쪽)이 + */
  E: (len: number) => { const c = len / 2; return `M0 0L${c - 3} 0M${c - 3} -11L${c - 3} 11M${c + 3} -5L${c + 3} 5M${c + 3} 0L${len} 0`; },
  /** 임피던스나 부하를 나타내는 네모 */
  Z: (len: number) => `M0 0L8 0M8 -8L${len - 8} -8L${len - 8} 8L8 8ZM${len - 8} 0L${len} 0`,
  /** 다이오드: 왼쪽에서 오른쪽으로 흐른다 */
  D: (len: number) => { const c = len / 2; return `M0 0L${len} 0M${c - 7} -8L${c + 7} 0L${c - 7} 8ZM${c + 7} -8L${c + 7} 8`; },
  /** 사이리스터: 다이오드에 게이트를 단 것 */
  SCR: (len: number) => { const c = len / 2; return `M0 0L${len} 0M${c - 7} -8L${c + 7} 0L${c - 7} 8ZM${c + 7} -8L${c + 7} 8M${c + 7} 0L${c + 15} 12`; },
  /** 열린 스위치와 닫힌 스위치 */
  S: (len: number) => { const c = len / 2; return `M0 0L${c - 12} 0L${c + 9} -13M${c + 12} 0L${len} 0`; },
  ON: (len: number) => { const c = len / 2; return `M0 0L${c - 12} 0L${c + 12} 0L${len} 0`; },
  /** 퓨즈 */
  F: (len: number) => `M0 0L${len} 0M10 -6L${len - 10} -6L${len - 10} 6L10 6Z`,
} as const;
export type SymbolKind = keyof typeof SHAPES;

interface Look { color?: string; width?: number }
/** 이름을 놓을 자리를 따로 정하지 않으면 가로 기호는 위 가운데, 세로 기호는 오른쪽 */
interface Name { label?: string; lx?: number; ly?: number; anchor?: 'start' | 'middle' | 'end' }

/** 회로 기호 하나. (x, y) 에서 시작해 rot 도 쪽(0 = 오른쪽, 90 = 아래)으로 len 만큼 그린다 */
export function Sym({ kind, x, y, rot = 0, len = 50, color = 'currentColor', width = 1.8, label, lx, ly, anchor }: Look & Name & { kind: SymbolKind; x: number; y: number; rot?: number; len?: number }) {
  const across = rot % 180 === 0;
  const half = (rot === 180 || rot === 270 ? -1 : 1) * (len / 2);
  const [tx, ty] = across ? [x + half, y - 14] : [x + 15, y + half + 4];
  const dots = kind === 'S' || kind === 'ON';
  return (
    <g>
      <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round">
        <path d={SHAPES[kind](len)} />
        {dots && [-12, 12].map((d) => <circle key={d} cx={len / 2 + d} cy={0} r={2.2} fill={color} />)}
      </g>
      {label && <text x={lx ?? tx} y={ly ?? ty} textAnchor={anchor ?? (across ? 'middle' : 'start')} fontSize="12" fill={color}>{svgSub(label)}</text>}
    </g>
  );
}

/** 동그라미 기호: 전원(~, +)과 계기(V, A, W), 전동기(M), 발전기(G). (x, y) 가 가운데 */
export function Round({ x, y, r = 14, mark, color = 'currentColor', width = 1.8, label, lx = x + r + 6, ly = y + 4, anchor = 'start' }: Look & Name & { x: number; y: number; r?: number; mark: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--surface)" stroke={color} strokeWidth={width} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fill={color}>{mark}</text>
      {label && <text x={lx} y={ly} textAnchor={anchor} fontSize="12" fill={color}>{svgSub(label)}</text>}
    </g>
  );
}

export function Wire({ pts, color = 'currentColor', width = 1.5, dash }: Look & { pts: readonly Pt[]; dash?: string }) {
  return <polyline fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" points={pts.map((p) => p.join(',')).join(' ')} />;
}
/** 전선이 이어진 점들 */
export const Nodes = ({ at }: { at: readonly Pt[] }) => <>{at.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={2.5} fill="currentColor" />)}</>;
/** 접지. (x, y) 에서 아래로 */
export function Ground({ x, y, color = 'currentColor', width = 1.6 }: Look & { x: number; y: number }) {
  return <path d={`M${x} ${y}L${x} ${y + 8}M${x - 10} ${y + 8}L${x + 10} ${y + 8}M${x - 6} ${y + 12}L${x + 6} ${y + 12}M${x - 2.5} ${y + 16}L${x + 2.5} ${y + 16}`} fill="none" stroke={color} strokeWidth={width} />;
}
export function Txt({ x, y, children, anchor = 'middle', size = 12, color = 'currentColor' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end'; size?: number; color?: string }): ReactNode {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color}>{svgSub(children)}</text>;
}

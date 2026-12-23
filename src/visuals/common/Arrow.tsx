import { svgSub } from './sub';

/** 크기를 견주는 가로 막대 화살표. 짧으면 몸통이 촉보다 넓어져 방향이 안 보이므로 촉만 그린다 */
export function BarArrow({ x1, x2, y, color, width, head }: { x1: number; x2: number; y: number; color: string; width: number; head: number }) {
  const len = Math.abs(x2 - x1);
  if (len >= 20) return <Arrow x1={x1} y1={y} x2={x2} y2={y} color={color} width={width} head={head} />;
  const h = Math.max(3.5, Math.min(6, len * 0.7));
  return <g stroke={color} fill={color}><polygon points={`${x2},${y} ${x1},${y - h} ${x1},${y + h}`} stroke="none" /></g>;
}

export function Arrow({ x1, y1, x2, y2, color = 'currentColor', width = 2, dashed = false, label, head = 9 }: {
  x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; dashed?: boolean; label?: string; head?: number;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const h = Math.min(head, len * 0.4);
  const bx = x2 - h * Math.cos(ang), by = y2 - h * Math.sin(ang);
  const px = (h / 2) * Math.sin(ang), py = (h / 2) * Math.cos(ang);
  return (
    <g stroke={color} fill={color}>
      <line x1={x1} y1={y1} x2={bx} y2={by} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined} />
      {len > 1 && <polygon points={`${x2},${y2} ${bx + px},${by - py} ${bx - px},${by + py}`} stroke="none" />}
      {label && <text x={x2 + 8 * Math.cos(ang)} y={y2 + 8 * Math.sin(ang) + 4} fontSize="13" stroke="none" textAnchor={Math.cos(ang) < -0.3 ? 'end' : 'start'}>{svgSub(label)}</text>}
    </g>
  );
}

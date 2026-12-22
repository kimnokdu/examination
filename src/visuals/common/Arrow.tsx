import { svgSub } from './sub';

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

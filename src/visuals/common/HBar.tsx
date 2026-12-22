import { svgSub } from './sub';

/** 가로 막대 한 줄: 왼쪽 이름, 막대, 막대 끝에 값. (x, y) 는 막대의 왼쪽 위 */
export function HBar({ x, y, name, value, width, color, h = 16 }: {
  x: number; y: number; name: string; value: string; width: number; color: string; h?: number;
}) {
  const w = Math.max(0, width);
  return (
    <g>
      <text x={x - 6} y={y + h / 2 + 4} fontSize="12" textAnchor="end">{svgSub(name)}</text>
      <rect x={x} y={y} width={w} height={h} rx={2} fill={color} stroke="none" />
      <text x={x + w + 6} y={y + h / 2 + 4} fontSize="12" fill={color}>{svgSub(value)}</text>
    </g>
  );
}

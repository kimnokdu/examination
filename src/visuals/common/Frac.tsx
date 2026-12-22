import { svgSub } from './sub';

/** 분수 글자. (x, y) 는 가로줄의 가운데 */
export function Frac({ x, y, num, den, color = 'currentColor', fontSize = 14 }: {
  x: number; y: number; num: string; den: string; color?: string; fontSize?: number;
}) {
  const half = (Math.max(...[num, den].map((s) => s.replace(/[_{}]/g, '').length)) * fontSize * 0.55) / 2 + 3;
  return (
    <g>
      <text x={x} y={y - 5} fontSize={fontSize} textAnchor="middle" fill={color}>{svgSub(num)}</text>
      <line x1={x - half} y1={y} x2={x + half} y2={y} stroke={color} strokeWidth={1.4} />
      <text x={x} y={y + fontSize + 1} fontSize={fontSize} textAnchor="middle" fill={color}>{svgSub(den)}</text>
    </g>
  );
}

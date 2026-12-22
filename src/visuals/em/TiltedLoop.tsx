/**
 * 비스듬히 본 원형 고리(축은 가로). 왼쪽 호가 앞쪽(굵게), 오른쪽 호가 뒤쪽(가늘게).
 * 전류는 앞쪽에서 아래로, 뒤쪽에서 위로 흐른다. 오른나사 법칙에 따라 안쪽 자계는 오른쪽을 향한다.
 */
export function TiltedLoop({ cx, cy, rx, ry, color, width }: {
  cx: number; cy: number; rx: number; ry: number; color: string; width: number;
}) {
  const s = Math.min(6, ry * 0.2 + 1);
  const tip = (x: number, dir: 1 | -1) => `${x},${cy + dir * s} ${x - s},${cy - dir * s} ${x + s},${cy - dir * s}`;
  return (
    <g>
      <path d={`M${cx} ${cy - ry} A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}`} fill="none" stroke={color} strokeWidth={width * 0.55} opacity={0.75} />
      <path d={`M${cx} ${cy - ry} A${rx} ${ry} 0 0 0 ${cx} ${cy + ry}`} fill="none" stroke={color} strokeWidth={width * 1.4} />
      <polygon points={tip(cx - rx, 1)} fill={color} stroke="none" />
      <polygon points={tip(cx + rx, -1)} fill={color} stroke="none" />
    </g>
  );
}

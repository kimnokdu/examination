import { minus } from './geom';
import { svgSub } from './sub';

/** 그래프 영역(픽셀). y0 이 위, y1 이 아래 */
export interface Box { x0: number; x1: number; y0: number; y1: number }
export interface Scale {
  box: Box;
  x: (v: number) => number;
  y: (v: number) => number;
  /** fn 의 그래프. 세로 범위를 벗어난 구간에서는 선을 끊는다 */
  path: (fn: (v: number) => number, from?: number, to?: number, n?: number) => string;
}

export function makeScale(box: Box, [xa, xb]: readonly [number, number], [ya, yb]: readonly [number, number]): Scale {
  const x = (v: number) => box.x0 + ((v - xa) / (xb - xa)) * (box.x1 - box.x0);
  const y = (v: number) => box.y1 - ((v - ya) / (yb - ya)) * (box.y1 - box.y0);
  const slack = (yb - ya) * 1e-6;
  const path: Scale['path'] = (fn, from = xa, to = xb, n = 200) => {
    let d = '';
    let pen = false;
    for (let i = 0; i <= n; i++) {
      const v = from + ((to - from) * i) / n;
      const f = fn(v);
      if (!Number.isFinite(f) || f < ya - slack || f > yb + slack) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${x(v).toFixed(1)} ${y(f).toFixed(1)} `;
      pen = true;
    }
    return d.trim();
  };
  return { box, x, y, path };
}

/** 축·눈금·격자. 세로축 이름은 그래프 위, 가로축 이름은 눈금 숫자 아래(그래프 아래로 32 를 비워 둔다) */
export function Axes({ s, xTicks = [], yTicks = [], xLabel, yLabel, fmtX = minus, fmtY = minus }: {
  s: Scale; xTicks?: readonly number[]; yTicks?: readonly number[]; xLabel?: string; yLabel?: string;
  fmtX?: (v: number) => string; fmtY?: (v: number) => string;
}) {
  const { x0, x1, y0, y1 } = s.box;
  return (
    <g>
      {xTicks.map((v) => <line key={`gx${v}`} x1={s.x(v)} y1={y0} x2={s.x(v)} y2={y1} stroke="var(--line)" strokeWidth={0.8} />)}
      {yTicks.map((v) => <line key={`gy${v}`} x1={x0} y1={s.y(v)} x2={x1} y2={s.y(v)} stroke="var(--line)" strokeWidth={0.8} />)}
      <path d={`M${x0} ${y0} V${y1} H${x1}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
      {xTicks.map((v) => <text key={`tx${v}`} x={s.x(v)} y={y1 + 14} fontSize="11" textAnchor="middle" fill="var(--muted)">{fmtX(v)}</text>)}
      {yTicks.map((v) => <text key={`ty${v}`} x={x0 - 5} y={s.y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{fmtY(v)}</text>)}
      {yLabel && <text x={x0} y={y0 - 7} fontSize="11" fill="var(--muted)">{svgSub(yLabel)}</text>}
      {xLabel && <text x={x1} y={y1 + 28} fontSize="11" textAnchor="end" fill="var(--muted)">{svgSub(xLabel)}</text>}
    </g>
  );
}

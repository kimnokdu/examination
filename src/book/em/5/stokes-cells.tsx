import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { CELLS, cellTurn, cellsReadout, merged, type Edge } from './curl.math';

const U = 56;
const [CX, CY] = [180, 122];
const px = (x: number) => CX + U * x;
const py = (y: number) => CY - U * y;

/** 변을 따라 가는 화살표. inset 만큼 칸 안쪽(가는 쪽의 왼쪽)으로 들인다 */
function side({ from, to }: Edge, inset: number, color: string, w: number, key: number) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const ox = px(from[0]) - inset * dy;
  const oy = py(from[1]) - inset * dx;
  const p = (u: number, s = 0) => `${(ox + u * dx - s * dy).toFixed(1)} ${(oy - u * dy - s * dx).toFixed(1)}`;
  return (
    <g key={key} fill={color} stroke={color}>
      <path d={`M${p(11)}L${p(38)}`} strokeWidth={w} />
      <path d={`M${p(45)}L${p(36, 4)}L${p(36, -4)}Z`} strokeWidth={0} />
    </g>
  );
}

/** 칸을 붙이면 맞닿은 변이 지워지고 바깥 테두리를 돈 값만 남는다 */
export default function StokesCells() {
  const [k, setK] = useState(2);
  const v = cellsReadout(k);
  const { border, inner } = merged(k);
  return (
    <FigFrame title="칸을 붙이면 안쪽 변이 지워진다">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 290" role="img" aria-label="네모 칸을 붙여 가며 칸마다 돈 값과 바깥 테두리를 보이는 그림">
            {CELLS.map(([x, y], i) => <rect key={i} x={px(x)} y={py(y + 1)} width={U} height={U} fill={i < k ? 'var(--accent)' : 'none'} fillOpacity={0.08} stroke="var(--line)" />)}
            <circle cx={CX} cy={CY} r={U} fill="var(--m-copper)" fillOpacity={0.22} stroke="var(--m-copper)" strokeDasharray="5 4" />
            {inner.map((e, i) => side(e, 6, 'var(--muted)', 1.2, i))}
            {border.map((e, i) => side(e, 0, 'var(--text)', 2.6, i))}
            {CELLS.slice(0, k).map(([x, y], i) => (
              <text key={i} x={px(x + 0.5)} y={py(y + 0.5) + 5} fontSize="13" textAnchor="middle" fill="var(--text)" fontWeight={cellTurn(i) ? 700 : 400}>{cellTurn(i) ? cellTurn(i).toFixed(2) : '0'}</text>
            ))}
            <g fontSize="13" fill="var(--text)">
              <text x={12} y={262}>{`지워진 변 ${v.pairs}쌍, 남은 테두리 ${v.border}변`}</text>
              <text x={12} y={283}>칸 값의 합 = 바깥 테두리 한 바퀴</text>
              <text x={348} y={283} textAnchor="end" fontSize="17" fontWeight={700}>{v.sum}</text>
            </g>
          </svg>
          <Slider label="붙인 칸" min={1} max={16} step={1} value={k} onChange={setK} format={(n) => `${n}칸`} />
          <p className="fig-note">둥근 바탕은 전류가 앞으로 흐르는 도선의 단면이다. 칸에 적은 수는 그 칸을 시계 반대로 돌며 H·dl을 더한 값이다. 도선의 전체 전류는 6.28이다. 앞 그림처럼 반지름과 겉면의 자계를 1로 놓았다. 화살표는 도는 방향만 나타낸다.</p>
        </div>
      )}
    </FigFrame>
  );
}

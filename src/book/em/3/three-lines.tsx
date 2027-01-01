import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { LINES, lines, parts } from './polarize.math';

type What = 'D' | 'e0E' | 'P';
const WHAT = [{ value: 'D', label: 'D의 선' }, { value: 'e0E', label: 'ε_0E의 선' }, { value: 'P', label: 'P의 선' }] as const;
const RATIOS = [1, 2, 3, 4, 6].map((value) => ({ value, label: `ε_s=${value}` }));
/** 단면의 왼쪽, 너비, +판, 유전체의 위아래, −판 */
const [X, W, TOP, IN, OUT, BOT] = [24, 264, 26, 66, 156, 196];
const at = (i: number) => X + ((i + 0.5) * W) / LINES;
const num = (v: number) => v.toFixed(2);

function Line({ x, y0, y1 }: { x: number; y0: number; y1: number }) {
  const mid = (y0 + y1) / 2 + 4;
  return (
    <g stroke="var(--ph-a)" fill="var(--ph-a)">
      <path d={`M${x} ${y0}V${y1}`} strokeWidth={1.6} fill="none" />
      <path d={`M${x} ${mid}L${x - 3.5} ${mid - 7}L${x + 3.5} ${mid - 7}Z`} stroke="none" />
    </g>
  );
}

/** D 의 선은 진전하에서만, ε₀E 의 선은 모든 전하에서, P 의 선은 분극전하에서만 시작하고 끝난다 */
export default function ThreeLines() {
  const [what, setWhat] = useState<What>('D');
  const [er, setEr] = useState(3);
  const n = lines(er);
  const v = parts(er);
  // 유전체 속에서 ε₀E 가 남는 선. 고르게 골라 나머지 선은 분극전하에서 끊긴다
  const stays = (i: number) => Math.floor(((i + 1) * n.e0E) / LINES) > Math.floor((i * n.e0E) / LINES);
  const free = er > 1;
  return (
    <FigFrame title="D와 ε₀E와 P의 선">
      {() => (
        <div className="fig-body">
          <Seg label="볼 선" options={WHAT} value={what} onChange={setWhat} />
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="두 판 사이에 유전체를 넣은 단면. 고른 양의 선이 어느 전하에서 시작하고 끝나는지 보인다">
            <rect x={X} y={IN} width={W} height={OUT - IN} fill="var(--accent)" fillOpacity={0.14} stroke="var(--accent)" strokeOpacity={0.5} />
            {Array.from({ length: LINES }, (_, i) => (
              <g key={i}>
                {what === 'D' && <Line x={at(i)} y0={TOP + 4} y1={BOT - 4} />}
                {what === 'e0E' && (stays(i)
                  ? <Line x={at(i)} y0={TOP + 4} y1={BOT - 4} />
                  : <><Line x={at(i)} y0={TOP + 4} y1={IN - 6} /><Line x={at(i)} y0={OUT + 6} y1={BOT - 4} /></>)}
                {what === 'P' && !stays(i) && <Line x={at(i)} y0={IN + 6} y1={OUT - 6} />}
                {/* 유전체 겉의 분극전하: 그 자리에서 ε₀E 의 선이 끊기고 P 의 선이 시작한다 */}
                {free && !stays(i) && (
                  <g strokeWidth={1.6} fill="none">
                    {/* 선에 겹치면 +의 세로획이 묻히므로 선 옆에 적는다 */}
                    <path d={`M${at(i) + 3} ${IN + 5}H${at(i) + 11}`} stroke="var(--pole-s)" />
                    <path d={`M${at(i) + 3} ${OUT - 5}H${at(i) + 11}M${at(i) + 7} ${OUT - 9}V${OUT - 1}`} stroke="var(--pole-n)" />
                  </g>
                )}
              </g>
            ))}
            {what === 'P' && !free && <text x={X + W / 2} y={(IN + OUT) / 2 + 4} fontSize="13" textAnchor="middle" fill="var(--muted)">분극이 없어 P의 선도 없다</text>}
            <path d={`M${X} ${TOP}H${X + W}`} stroke="var(--pole-n)" strokeWidth={8} fill="none" />
            <path d={`M${X} ${BOT}H${X + W}`} stroke="var(--pole-s)" strokeWidth={8} fill="none" />
            <g fontSize="12" fill="var(--text)">
              <text x={X} y={14} fill="var(--pole-n)">+판(진전하)</text>
              <text x={X} y={216} fill="var(--pole-s)">−판(진전하)</text>
              <text x={X + W + 8} y={IN - 16}>틈</text>
              <text x={X + W + 8} y={(IN + OUT) / 2 + 4} fill="var(--accent)">유전체</text>
              <text x={X + W + 8} y={BOT - 14}>틈</text>
              {free && <text x={X + W + 8} y={IN + 8} fill="var(--pole-s)">−분극</text>}
              {free && <text x={X + W + 8} y={OUT + 2} fill="var(--pole-n)">+분극</text>}
            </g>
          </svg>
          <Seg label="비유전율" options={RATIOS} value={er} onChange={setEr} />
          <svg className="viz-svg" viewBox="0 0 360 76" role="img" aria-label="틈과 유전체 속에서 D, ε₀E, P의 값">
            <g fontSize="12" fill="var(--text)">
              {([['곳', 'D', 'ε_0E', 'P'], ['틈', num(1), num(1), num(0)], ['유전체', num(v.D), num(v.e0E), num(v.P)]] as const).map((row, r) => (
                <g key={r}>
                  {row.map((t, c) => <text key={c} x={[24, 140, 220, 300][c]} y={18 + r * 22} textAnchor={c ? 'middle' : 'start'} fontWeight={r === 0 ? 700 : 400}>{svgSub(t)}</text>)}
                </g>
              ))}
              <path d="M20 25H340" stroke="var(--line)" fill="none" />
            </g>
          </svg>
          <p className="fig-note">값은 D를 1로 본 것이다. 선의 수 12가닥도 같은 비로 그렸다. 판 가장자리의 휘어짐은 뺐다.</p>
        </div>
      )}
    </FigFrame>
  );
}

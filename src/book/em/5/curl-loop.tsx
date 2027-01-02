import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { H, SECTOR, sector, sectorReadout, turnHead } from './curl.math';

const [CX, CY, A] = [180, 170, 70];
/** 겉면의 자계 1 을 나타내는 화살표 길이 */
const K = 40;
const at = (r: number, a: number): [number, number] => [CX + A * r * Math.cos(a), CY - A * r * Math.sin(a)];
const xy = (p: [number, number]) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** (x, y) 에서 (dx, dy) 만큼의 화살표 */
function arrow(x: number, y: number, dx: number, dy: number, color: string, w = 2, key?: number) {
  const len = Math.hypot(dx, dy);
  const [ux, uy] = [dx / len, dy / len];
  const head = Math.min(7, len * 0.7);
  const p = (d: number, side = 0) => xy([x + ux * d - uy * side, y + uy * d + ux * side]);
  return (
    <g key={key} fill={color} stroke={color}>
      <path d={`M${p(0)}L${p(len - head)}`} strokeWidth={w} />
      <path d={`M${p(len)}L${p(len - head, head * 0.6)}L${p(len - head, -head * 0.6)}Z`} strokeWidth={0} />
    </g>
  );
}

/** 작은 고리를 돈 값을 넓이로 나누면 전류가 지나는 곳에서는 J, 지나지 않는 곳에서는 자계가 돌아도 0 이다 */
export default function CurlLoop() {
  const [r, setR] = useState(0.6);
  const s = sector(r);
  const v = sectorReadout(r);
  const [a0, a1] = [Math.PI / 2 - SECTOR.phi / 2, Math.PI / 2 + SECTOR.phi / 2];
  const outline = `M${xy(at(s.r2, a0))}A${A * s.r2} ${A * s.r2} 0 0 0 ${xy(at(s.r2, a1))}L${xy(at(s.r1, a1))}A${A * s.r1} ${A * s.r1} 0 0 1 ${xy(at(s.r1, a0))}Z`;
  /** 고리를 도는 쪽을 알리는 촉. 도는 길이 화살표에 덮이지 않게 가운데에서 비켜 단다 */
  const head = (rr: number, side: 'outer' | 'inner') => {
    const [x, y] = at(rr, Math.PI / 2 + (side === 'outer' ? 1 : -1) * SECTOR.phi * 0.32);
    return <path d={`M${turnHead(x, y, side).map(xy).join('L')}Z`} fill="var(--text)" />;
  };
  return (
    <FigFrame title="작은 고리로 회전 재기">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 244" role="img" aria-label="전류가 앞으로 흐르는 굵은 도선의 단면과 그 둘레의 자계, 자리를 옮기는 작은 부채꼴 고리">
            <circle cx={CX} cy={CY} r={A} fill="var(--m-copper)" fillOpacity={0.28} stroke="var(--m-copper)" strokeWidth={1.5} />
            {[0.5, 1, 1.5].map((rr) => [0, 180, 35, 145, -35, 215].map((deg) => {
              const a = (deg * Math.PI) / 180;
              const [x, y] = at(rr, a);
              const len = K * H(rr);
              const [ux, uy] = [-Math.sin(a), -Math.cos(a)];
              return arrow(x - (ux * len) / 2, y - (uy * len) / 2, ux * len, uy * len, 'var(--ph-b)', 1.6, rr * 1000 + deg);
            }))}
            <text x={CX} y={CY + 50} fontSize="12" textAnchor="middle" fill="var(--flow)">⊙ 앞으로 J</text>
            <path d={outline} fill="var(--text)" fillOpacity={0.08} stroke="var(--text)" strokeWidth={2} />
            {head(s.r2, 'outer')}
            {head(s.r1, 'inner')}
            {arrow(CX + (K * H(s.r2)) / 2, CY - A * s.r2 - 8, -K * H(s.r2), 0, 'var(--ph-b)', 3.4)}
            {arrow(CX + (K * H(s.r1)) / 2, CY - A * s.r1 + 9, -K * H(s.r1), 0, 'var(--ph-b)', 3.4)}
            <g fontSize="12" fill="var(--text)">
              <text x={10} y={18} fill="var(--ph-b)">화살표: 자계 H</text>
            </g>
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 92" role="img" aria-label="고리의 두 호를 돈 값과 합, 넓이로 나눈 값">
            <g fontSize="13" fill="var(--text)">
              <text x={12} y={16}>위의 바깥 호: H × 길이</text>
              <text x={348} y={16} textAnchor="end" fontWeight={700}>{`+${v.outer}`}</text>
              <text x={12} y={37}>아래 안 호: 거꾸로 지나 뺀다</text>
              <text x={348} y={37} textAnchor="end" fontWeight={700}>{`−${v.inner}`}</text>
              <path d="M12 47H348" stroke="var(--line)" />
              <text x={12} y={64}>{`한 바퀴의 합 (넓이 ${v.area})`}</text>
              <text x={348} y={64} textAnchor="end" fontWeight={700}>{v.sum}</text>
              <text x={12} y={86}>합 ÷ 넓이 = 회전</text>
              <text x={348} y={87} textAnchor="end" fontWeight={700} fontSize="17">{v.curl}</text>
            </g>
          </svg>
          <Slider label="고리 r" min={0.4} max={1.8} step={0.1} value={r} onChange={(x) => setR(Math.round(x * 10) / 10)} format={(x) => `${x.toFixed(1)} a`} />
          <p className="fig-note">도선의 반지름 a를 길이 1, 겉면의 자계를 1로 놓았다. 이때 도선 속의 전류밀도는 2다. 옆의 두 변은 자계와 직각이라 더할 것이 없다.</p>
        </div>
      )}
    </FigFrame>
  );
}

import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { capacitance, inductance, places, spacing } from './line-constants.math';

const R = 0.015; // m
/** 그림의 눈금 [px/m], 바닥의 높이 */
const K = 14;
const [CX, FLOOR] = [180, 172];
const ROOT3 = Math.sqrt(3);
const PAIRS = [[0, 1], [1, 2], [2, 0]] as const;
const NAMES = ['D_{ab}', 'D_{bc}', 'D_{ca}'];

/** 가운데 선을 올리고 내리면 세 선간거리가 달라지고, 등가선간거리와 L·C 는 천천히 따라간다 */
export default function LineSpacing() {
  const [D, setD] = useState(5);
  const [q, setQ] = useState(0);
  const h = q * D;
  const at = places(D, h).map(([x, y]) => [CX + x * K, FLOOR - y * K] as const);
  const { d, De } = spacing(D, h);
  const flat = q === 0;
  const tri = Math.abs(q - ROOT3) < 1e-9;
  const bars = [...NAMES.map((name, i) => ({ name, v: d[i], color: 'var(--muted)' })), { name: 'D_e', v: De, color: 'var(--ok)' }];
  const BK = 232 / 12; // 가장 긴 선간거리 12 m
  return (
    <FigFrame title="등가선간거리">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 276" role="img" aria-label="세 도체의 배치와 선간거리, 등가선간거리">
            {PAIRS.map(([i, j]) => <line key={i} x1={at[i][0]} y1={at[i][1]} x2={at[j][0]} y2={at[j][1]} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />)}
            {at.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={6} fill={`var(--ph-${'abc'[i]})`} />
                <text x={x + (i === 0 ? -12 : i === 2 ? 12 : 0)} y={y + (i === 1 ? -12 : 4)} fontSize="13" textAnchor={i === 0 ? 'end' : i === 2 ? 'start' : 'middle'} fill={`var(--ph-${'abc'[i]})`}>{'abc'[i]}</text>
              </g>
            ))}
            {bars.map((b, i) => (
              <g key={b.name}>
                <text x={52} y={203 + i * 21} fontSize="12" textAnchor="end" fill={b.color}>{svgSub(b.name)}</text>
                <rect x={60} y={192 + i * 21} width={b.v * BK} height={13} rx={2} fill={b.color} />
                <text x={66 + b.v * BK} y={203 + i * 21} fontSize="12" fill={b.color}>{`${b.v.toFixed(2)} m`}</text>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span>{flat ? '수평 일직선: D_e = ∛2 × D' : tri ? '정삼각형: D_e = D' : '그 사이의 배치'}</span>
              <span>{`L = ${inductance(De, R).toFixed(3)} mH/km`}</span>
              <span>{`C = ${capacitance(De, R).toFixed(5)} μF/km`}</span>
            </p>
            <Seg label="배치" options={[{ value: 0, label: '수평 일직선' }, { value: ROOT3, label: '정삼각형' }]} value={tri ? ROOT3 : flat ? 0 : -1} onChange={setQ} />
            <Slider label="간격 D" min={2} max={6} step={0.5} value={D} onChange={setD} format={(v) => `${v} m`} />
            <Slider label="가운데 선 높이" min={0} max={1.75} step={0.05} value={tri ? 1.75 : q} onChange={(v) => setQ(v >= 1.75 ? ROOT3 : v)} format={() => `${h.toFixed(1)} m`} />
            <p className="fig-note">전선의 반지름은 1.5 cm로 셈했다. D는 수평 배치일 때 이웃한 두 선의 간격이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

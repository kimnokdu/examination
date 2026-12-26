import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub, svgSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { capacitance, inductance, places, spacing } from './line-constants.math';

const R = 0.015; // m
/** 그림의 눈금 [px/m], 바닥의 높이 */
const K = 14;
const [CX, FLOOR] = [180, 96];
const PAIRS = [[0, 1], [1, 2], [2, 0]] as const;
const NAMES = ['D_{ab}', 'D_{bc}', 'D_{ca}'];

/** 이웃 거리를 둔 채 가운데 선을 올리면 바깥 두 선의 거리가 줄고, 등가선간거리와 L·C 는 천천히 따라간다 */
export default function LineSpacing() {
  const [D, setD] = useState(5);
  const [deg, setDeg] = useState(0);
  const at = places(D, deg).map(([x, y]) => [CX + x * K, FLOOR - y * K] as const);
  const { d, De } = spacing(D, deg);
  const flat = deg === 0;
  const tri = deg === 60;
  const bars = [...NAMES.map((name, i) => ({ name, v: d[i], color: 'var(--muted)' })), { name: 'D_e', v: De, color: 'var(--ok)' }];
  const BK = 232 / 12; // 가장 긴 선간거리 12 m
  return (
    <FigFrame title="등가선간거리">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="세 도체의 배치와 선간거리, 등가선간거리">
            {PAIRS.map(([i, j]) => <line key={i} x1={at[i][0]} y1={at[i][1]} x2={at[j][0]} y2={at[j][1]} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />)}
            {at.map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={6} fill={`var(--ph-${'abc'[i]})`} />
                <text x={x + (i === 0 ? -12 : i === 2 ? 12 : 0)} y={y + (i === 1 ? -12 : 4)} fontSize="13" textAnchor={i === 0 ? 'end' : i === 2 ? 'start' : 'middle'} fill={`var(--ph-${'abc'[i]})`}>{'abc'[i]}</text>
              </g>
            ))}
            {bars.map((b, i) => (
              <g key={b.name}>
                <text x={52} y={127 + i * 21} fontSize="12" textAnchor="end" fill={b.color}>{svgSub(b.name)}</text>
                <rect x={60} y={116 + i * 21} width={b.v * BK} height={13} rx={2} fill={b.color} />
                <text x={66 + b.v * BK} y={127 + i * 21} fontSize="12" fill={b.color}>{`${b.v.toFixed(2)} m`}</text>
              </g>
            ))}
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><b style={{ fontWeight: 400 }}>{htmlSub(flat ? `수평 일직선: D_e = ∛2 × D = ${De.toFixed(2)} m` : tri ? `정삼각형: D_e = D = ${De.toFixed(2)} m` : `그 사이의 배치: D_e = ${De.toFixed(2)} m`)}</b></span>
              <span>{`L = ${inductance(De, R).toFixed(3)} mH/km`}</span>
              <span>{`C = ${capacitance(De, R).toFixed(5)} μF/km`}</span>
            </p>
            <Seg label="배치" options={[{ value: 0, label: '수평 일직선' }, { value: 60, label: '정삼각형' }]} value={tri || flat ? deg : -1} onChange={setDeg} />
            <Slider label="간격 D" min={2} max={6} step={0.5} value={D} onChange={setD} format={(v) => `${v} m`} />
            <Slider label="가운데 선 올림" min={0} max={60} step={2} value={deg} onChange={setDeg} format={(v) => `${(D * Math.sin((v * Math.PI) / 180)).toFixed(1)} m`} />
            <p className="fig-note">D는 이웃한 두 선(a와 b, b와 c)의 거리이고 두 배치에서 같다. 가운데 선을 올리면 바깥 두 선이 모인다. 전선의 반지름은 1.5 cm로 셈했다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

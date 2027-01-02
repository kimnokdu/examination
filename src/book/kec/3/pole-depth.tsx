import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { embedDepth, type Load, type Pole } from './support.math';

const LOADS = [{ value: 'light', label: '6.8 kN 이하' }, { value: 'mid', label: '6.8 초과 9.8 kN 이하' }, { value: 'heavy', label: '9.81 초과 14.72 kN 이하' }] as const;
const POLES = [{ value: 'rc', label: '콘크리트주' }, { value: 'wood', label: '목주' }] as const;
const GY = 222; // 지표면의 화면 y
const M = 11; // 1 m
const X = 150; // 전주의 가운데
const text = (d: number) => (Math.abs(d * 10 - Math.round(d * 10)) < 1e-9 ? d.toFixed(1) : d.toFixed(2));

/** 조문이 어느 것인지는 전장과 설계하중이 정하고, 묻는 깊이는 그 조문의 식이나 값이다 */
export default function PoleDepth() {
  const [len, setLen] = useState(12);
  const [load, setLoad] = useState<Load>('light');
  const [kind, setKind] = useState<Pole>('rc');
  const found = embedDepth(len, load, kind);
  const d = found?.depth ?? 0;
  const bottom = GY + d * M;
  const top = bottom - len * M;
  const rule = !found
    ? `전장 ${len} m는 이 설계하중의 조문(14 m 이상 20 m 이하)에 없다. 깊이만 지키는 길이 없으므로 기초의 안전율 2 이상으로 셈한다.`
    : found.clause === '가' ? (len <= 15 ? `전장 15 m 이하: ${len} ÷ 6 = ${text(d)} m 이상 (331.7의 1 가)` : '전장 15 m 초과: 2.5 m 이상 (331.7의 1 가)')
      : found.clause === '나' ? '전장 16 m 초과 20 m 이하: 2.8 m 이상 (331.7의 1 나)'
        : found.clause === '다' ? `가의 값 ${text(d - 0.3)} m에 0.3 m를 더해 ${text(d)} m 이상 (331.7의 1 다)`
          : len <= 15 ? `${len} ÷ 6에 0.5 m를 더해 ${text(d)} m 이상 (331.7의 1 라)` : `전장 ${len <= 18 ? '15 m 초과 18 m 이하: 3 m' : '18 m 초과: 3.2 m'} 이상 (331.7의 1 라)`;
  return (
    <FigFrame title="전주를 얼마나 깊이 묻나">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label={`전장 ${len} m 전주를 ${found ? `${text(d)} m 묻은 모습` : '세운 모습'}`}>
            <rect x={20} y={GY} width={320} height={40} fill="var(--muted)" fillOpacity={0.18} />
            <line x1={20} y1={GY} x2={340} y2={GY} stroke="var(--muted)" strokeWidth={1.4} />
            <text x={336} y={GY - 6} fontSize="12" textAnchor="end" fill="var(--muted)">지표면</text>
            {found && <rect x={X - 5} y={top} width={10} height={len * M} fill="var(--m-alu)" stroke="var(--text)" strokeWidth={1} />}
            {!found && <rect x={X - 5} y={GY - len * M * 0.85} width={10} height={len * M * 0.85} fill="none" stroke="var(--muted)" strokeDasharray="5 4" />}
            {found && (
              <g stroke="var(--accent)" strokeWidth={1.6} fill="none">
                <path d={`M${X + 22} ${GY} V${bottom} M${X + 17} ${GY} H${X + 27} M${X + 17} ${bottom} H${X + 27}`} />
                <path d={`M${X - 26} ${top} V${bottom} M${X - 31} ${top} H${X - 21} M${X - 31} ${bottom} H${X - 21}`} stroke="var(--text)" />
              </g>
            )}
            {found && <text x={X + 32} y={Math.max((GY + bottom) / 2 + 5, GY + 17)} fontSize="14" fontWeight={700} fill="var(--accent)">{`묻힘 ${text(d)} m`}</text>}
            {found && <text x={X - 34} y={(top + bottom) / 2} fontSize="13" textAnchor="end" fill="var(--text)">{`전장 ${len} m`}</text>}
            {found && <text x={X + 22} y={top + 14} fontSize="12" fill="var(--muted)">{`지표면 위 ${text(len - d)} m`}</text>}
          </svg>
          <div className="fig-body">
            <p className="fig-note">{rule}</p>
            <Slider label="전장" min={8} max={20} step={0.5} value={len} onChange={setLen} format={(v) => `${v} m`} />
            <Seg label="설계하중" options={LOADS} value={load} onChange={(v) => { setLoad(v); if (v !== 'light') { setKind('rc'); if (len < 14) setLen(14); } }} />
            <Seg label="지지물" options={POLES} value={kind} onChange={(v) => { setKind(v); if (v === 'wood') setLoad('light'); }} />
          </div>
        </>
      )}
    </FigFrame>
  );
}

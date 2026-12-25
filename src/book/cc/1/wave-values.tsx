import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { FigFrame } from '../../FigFrame';
import { shapeValue, waveStats, type WaveShape } from './waveform.math';

const SHAPES: { value: WaveShape; label: string }[] = [
  { value: 'sine', label: '정현파' }, { value: 'full', label: '전파정류' }, { value: 'half', label: '반파정류' },
  { value: 'triangle', label: '삼각파' }, { value: 'square', label: '구형파' }, { value: 'pulse', label: '구형반파' },
];
const [X0, X1] = [44, 348];
const x = (u: number) => X0 + (u / 2) * (X1 - X0);
const yv = (v: number) => 72 - v * 50;
const ys = (v: number) => 218 - v * 60;
const line = (f: (u: number) => number) => Array.from({ length: 481 }, (_, k) => `${k ? 'L' : 'M'}${x(k / 240).toFixed(1)} ${f(k / 240).toFixed(1)}`).join('');

/** 실효값은 제곱한 파형의 평균에 제곱근을 씌운 높이다. 파형이 바뀌면 평균값, 실효값의 높이가 달라진다 */
export default function WaveValues() {
  const [shape, setShape] = useState<WaveShape>('sine');
  const s = waveStats(shape);
  const v = line((u) => yv(shapeValue(shape, u)));
  const sq = line((u) => ys(shapeValue(shape, u) ** 2));
  return (
    <FigFrame title="파형마다의 평균값과 실효값">
      {() => (
        <>
          <p className="legend-row" style={{ padding: '0 14px' }}>
            <span><i style={{ background: 'var(--ph-a)' }} />실효값</span>
            <span><i className="dash" style={{ background: 'var(--ph-b)' }} />평균값</span>
            <span><i className="dash" style={{ background: 'var(--ph-c)' }} />v²의 평균</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 230" role="img" aria-label="위는 파형과 평균값, 실효값의 높이, 아래는 파형을 제곱한 것과 그 평균">
            <text x={6} y={14} fontSize="12" fill="var(--muted)">v</text>
            {[[1, 'V_m'], [0, '0'], [-1, '−V_m']].map(([k, name]) => (
              <g key={name as string}>
                <line x1={X0} y1={yv(k as number)} x2={X1} y2={yv(k as number)} stroke="var(--line)" strokeWidth={k === 0 ? 1.4 : 0.8} />
                <text x={X0 - 5} y={yv(k as number) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">{k === 0 ? '0' : (<>{k === -1 ? '−' : ''}V<tspan dy="0.28em" fontSize="0.75em">m</tspan></>)}</text>
              </g>
            ))}
            <path d={v} fill="none" stroke="var(--text)" strokeWidth={2} />
            <line x1={X0} y1={yv(s.rms)} x2={X1} y2={yv(s.rms)} stroke="var(--ph-a)" strokeWidth={2} />
            <line x1={X0} y1={yv(s.average)} x2={X1} y2={yv(s.average)} stroke="var(--ph-b)" strokeWidth={2} strokeDasharray="6 4" />
            <text x={6} y={148} fontSize="12" fill="var(--muted)">v²</text>
            <text x={X0 - 5} y={ys(1) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">V<tspan dy="0.28em" fontSize="0.75em">m</tspan><tspan dy="-0.21em">²</tspan></text>
            <text x={X0 - 5} y={ys(0) + 4} fontSize="12" textAnchor="end" fill="var(--muted)">0</text>
            <path d={`${sq}L${X1} ${ys(0)}L${X0} ${ys(0)}Z`} fill="var(--ph-c)" opacity={0.16} />
            <path d={sq} fill="none" stroke="var(--text)" strokeWidth={1.6} />
            <line x1={X0} y1={ys(0)} x2={X1} y2={ys(0)} stroke="var(--line)" strokeWidth={1.4} />
            <line x1={X0} y1={ys(s.meanSquare)} x2={X1} y2={ys(s.meanSquare)} stroke="var(--ph-c)" strokeWidth={2} strokeDasharray="6 4" />
          </svg>
          <div className="fig-body">
            <Seg label="파형" options={SHAPES} value={shape} onChange={setShape} />
            <p className="legend-row">
              <span>평균값<output>{(100 * s.average).toFixed(1)} V</output></span>
              <span>실효값<output>{(100 * s.rms).toFixed(1)} V</output></span>
            </p>
            <p className="legend-row">
              <span>파형률<output>{s.formFactor.toFixed(2)}</output></span>
              <span>파고율<output>{s.crestFactor.toFixed(2)}</output></span>
            </p>
            <p className="fig-note">숫자는 최댓값이 100 V일 때다. 가로는 두 주기이고, 평균값은 부호를 뗀 크기의 평균이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

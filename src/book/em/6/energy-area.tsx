import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { BH, coreEnergy, coreH, linearH } from './core.math';

type Kind = 'line' | 'bend';
const KINDS = [{ value: 'line', label: '투자율이 일정' }, { value: 'bend', label: '포화하는 철' }] as const;
const HMAX = 2000;
const S = makeScale({ x0: 36, x1: 346, y0: 28, y1: 190 }, [0, HMAX], [0, 1.8]);
const num = (v: number) => Math.round(v).toLocaleString('ko-KR');

/** 에너지 밀도는 B 축과 곡선 사이의 넓이이고, 곧은 선일 때만 BH 의 절반이다 */
export default function EnergyArea() {
  const [kind, setKind] = useState<Kind>('line');
  const [B, setB] = useState(1.2);
  const h = kind === 'line' ? linearH : coreH;
  const H = h(B);
  const w = kind === 'line' ? (B * H) / 2 : coreEnergy(B);
  const pts = Array.from({ length: 81 }, (_, i) => { const b = (B * i) / 80; return `${S.x(h(b)).toFixed(1)} ${S.y(b).toFixed(1)}`; });
  return (
    <FigFrame title="에너지 밀도는 넓이">
      {() => (
        <div className="fig-body">
          <Seg label="철의 성질" options={KINDS} value={kind} onChange={setKind} />
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="자계 H와 자속밀도 B의 그래프. B축과 곡선 사이의 색칠한 넓이가 에너지 밀도다">
            <Axes s={S} xTicks={[0, 500, 1000, 1500, 2000]} yTicks={[0, 0.5, 1, 1.5]} xLabel="H [AT/m]" yLabel="B [T]" />
            <path d={`M${S.x(0)} ${S.y(0)}L${pts.join('L')}L${S.x(0)} ${S.y(B)}Z`} fill="var(--accent)" fillOpacity={0.24} />
            <path d={`M${Array.from({ length: 161 }, (_, i) => (1.75 * i) / 160).filter((b) => h(b) <= HMAX).map((b) => `${S.x(h(b)).toFixed(1)} ${S.y(b).toFixed(1)}`).join('L')}`} stroke="var(--ph-b)" strokeWidth={2.6} fill="none" />
            <path d={`M${S.x(0)} ${S.y(B)}H${S.x(H)}V${S.y(0)}`} stroke="var(--muted)" strokeDasharray="4 3" fill="none" />
            <circle cx={S.x(H)} cy={S.y(B)} r={5} fill="var(--accent)" />
          </svg>
          <Slider label="B [T]" min={0.2} max={1.6} step={0.1} value={B} onChange={setB} format={(v) => v.toFixed(1)} />
          <p className="fig-note">H = {num(H)} AT/m. 색칠한 넓이 w = <strong>{num(w)} J/m³</strong>, 점선 네모의 절반 ½BH = {num((B * H) / 2)} J/m³.</p>
          <p className="fig-note" style={{ minHeight: '3.2em' }}>{kind === 'line' ? '두 값이 같다. 비투자율이 약 800으로 일정한 철이다.' : `넓이가 ½BH보다 작다. 곡선을 따라 더해야 한다. ${BH.Bs} T에서 포화하는 철로 두었다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}

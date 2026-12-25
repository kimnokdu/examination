import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { acOutput, acRms } from './convert.math';

const TAU = Math.PI * 2;

/** 교류는 반 주기마다 같은 만큼 늦게 켜면 주파수는 그대로인 채 실효값과 전력만 줄어든다는 것을 알게 된다 */
export default function AcControl() {
  const [deg, setDeg] = useState(90);
  const alpha = (deg * Math.PI) / 180;
  const rms = acRms(alpha);
  const s = makeScale({ x0: 34, x1: 346, y0: 8, y1: 108 }, [0, TAU], [-1.12, 1.12]);
  const bars = [
    { name: '실효값', v: rms, y: 136, color: 'var(--accent)' },
    { name: '전력', v: rms * rms, y: 162, color: 'var(--flow)' },
  ];
  return (
    <FigFrame title="교류 위상제어">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 182" role="img" aria-label="전원 전압과 부하 전압의 파형, 실효값과 전력의 비율">
            <line x1={34} y1={s.y(0)} x2={346} y2={s.y(0)} stroke="var(--line)" strokeWidth={1.4} />
            <path d={s.path((w) => Math.sin(w), 0, TAU, 180)} fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="4 3" />
            <path d={s.path((w) => acOutput(w, alpha), 0, TAU - 1e-6, 720)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            {[0, 180, 360].map((d) => <text key={d} x={s.x((d * Math.PI) / 180)} y={120} fontSize="11" textAnchor={d === 0 ? 'start' : d === 360 ? 'end' : 'middle'} fill="var(--muted)">{`${d}°`}</text>)}
            {bars.map((b) => (
              <g key={b.name}>
                <text x={52} y={b.y + 11} fontSize="12" textAnchor="end" fill="var(--text)">{b.name}</text>
                <rect x={60} y={b.y} width={240} height={14} fill="none" stroke="var(--line)" />
                <rect x={60} y={b.y} width={240 * b.v} height={14} fill={b.color} />
                <text x={308} y={b.y + 11} fontSize="12" fill="var(--text)">{`${Math.round(b.v * 100)}%`}</text>
              </g>
            ))}
          </svg>
          <p className="legend-row">
            <span><i style={{ background: 'var(--accent)' }} />부하 전압</span>
            <span><i className="dash" style={{ background: 'var(--muted)' }} />전원 전압</span>
          </p>
          <p className="fig-note" aria-live="polite">{htmlSub(`α = ${deg}°: 부하 전압의 실효값은 ${rms.toFixed(2)}E 다.`)}</p>
          <Slider label="점호각 α" min={0} max={180} step={5} value={deg} onChange={setDeg} format={(v) => `${v}°`} />
          <p className="fig-note">트라이액과 저항 부하다. 막대는 α = 0°일 때를 100%로 본 값이다.</p>
        </div>
      )}
    </FigFrame>
  );
}

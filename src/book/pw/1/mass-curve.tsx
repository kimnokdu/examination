import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { DAYS, MASS, MEAN, storage } from './flow.math';

const S = makeScale({ x0: 40, x1: 350, y0: 22, y1: 212 }, [0, DAYS], [0, 1150]);
const WATER = 'var(--pole-s)';
const CURVE = MASS.map((v, d) => `${d ? 'L' : 'M'}${S.x(d).toFixed(1)} ${S.y(v).toFixed(1)}`).join(' ');
const MONTHS: Record<number, string> = { 0: '6월', 92: '9월', 183: '12월', 273: '3월' };

/** 늘 일정하게 쓰려는 유량이 클수록 큰 저수지가 있어야 한다 */
export default function MassCurve() {
  const [q, setQ] = useState(15);
  const s = storage(q);
  const use = (q * 86400) / 1e6;
  const end = MASS[s.from] + use * (s.to - s.from);
  return (
    <FigFrame title="적산유량곡선과 저수지 용량">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 244" role="img" aria-label={`늘 ${q} m³/s 를 쓰려면 저수 용량 ${Math.round(s.size)} 백만 m³`}>
            <Axes s={S} yTicks={[0, 250, 500, 750, 1000]} yLabel="6월부터 쌓인 물 [백만 m³]" />
            {Object.entries(MONTHS).map(([d, name]) => <text key={d} x={S.x(Number(d)) + 2} y={227} fontSize="11" fill="var(--muted)">{name}</text>)}
            <path d={CURVE} fill="none" stroke={WATER} strokeWidth={2.4} />
            <path d={`M${S.x(s.from).toFixed(1)} ${S.y(MASS[s.from]).toFixed(1)} L${S.x(s.to).toFixed(1)} ${S.y(end).toFixed(1)}`} stroke="var(--text)" strokeWidth={1.6} strokeDasharray="6 4" fill="none" />
            <path d={`M${S.x(s.to).toFixed(1)} ${S.y(end).toFixed(1)} V${S.y(MASS[s.to]).toFixed(1)}`} stroke="var(--force)" strokeWidth={4} fill="none" />
            <circle cx={S.x(s.from)} cy={S.y(MASS[s.from])} r={3.5} fill="var(--text)" />
          </svg>
          <p className="legend-row">
            <span><i style={{ background: WATER }} />들어온 물</span>
            <span><i className="dash" style={{ background: 'var(--text)' }} />쓰는 물</span>
            <span><i style={{ background: 'var(--force)' }} />필요한 저수 용량 <output>{Math.round(s.size)} 백만 m³</output></span>
          </p>
          <Slider label="늘 쓰는 유량" min={8} max={22} step={1} value={q} onChange={setQ} format={(v) => `${v} m³/s`} />
          <p className="fig-note">한 해의 평균 유량은 {MEAN.toFixed(1)} m³/s다. 저수지가 가득 찬 점(●)에서 시작해, 두 선이 가장 많이 벌어지는 만큼을 저수지가 메운다.</p>
        </div>
      )}
    </FigFrame>
  );
}

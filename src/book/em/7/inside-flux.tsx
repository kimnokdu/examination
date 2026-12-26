import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { field, INNER, linked, upTo } from './shape.math';

const s = makeScale({ x0: 40, x1: 344, y0: 24, y1: 190 }, [0, 4], [0, 1.08]);
const B = `${s.path(field, 0, 1, 40)} ${s.path(field, 1, 4, 120).replace('M', 'L')}`;
const weighted = (x: number) => field(x) * linked(x);
const area = (to: number) => `${s.path(weighted, 0, Math.min(1, to), 60)}${to > 1 ? s.path(weighted, 1, to, 120).replace('M', 'L') : ''}L${s.x(to)} ${s.y(0)}L${s.x(0)} ${s.y(0)}Z`;

/** 도선 속의 자속은 전류의 일부와만 얽혀서, 그 몫을 다 모아도 굵기와 관계없이 0.05 μH/m 다 */
export default function InsideFlux() {
  const [x, setX] = useState(1);
  const total = upTo(x);
  const inside = Math.min(total, INNER);
  return (
    <FigFrame title="도선 속과 밖의 자속">
      {() => (
        <div className="fig-body">
          <p className="legend-row">
            <span><i style={{ background: 'var(--muted)' }} />점선: 자속밀도 B</span>
            <span><i style={{ background: 'var(--ph-b)' }} />실선: B × 얽히는 몫</span>
          </p>
          <svg className="viz-svg" viewBox="0 0 360 228" role="img" aria-label="도선의 축에서 잰 거리에 따른 자속밀도와, 전류와 얽히는 몫을 곱한 값. 색칠한 넓이가 모은 인덕턴스다">
            <path d={area(x)} fill="var(--ph-b)" fillOpacity={0.22} />
            <Axes s={s} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 1]} yLabel="겉의 B를 1로" xLabel="축에서 잰 거리 r/a" />
            <path d={B} fill="none" stroke="var(--muted)" strokeWidth={1.8} strokeDasharray="5 4" />
            <path d={`${s.path(weighted, 0, 1, 60)} ${s.path(weighted, 1, 4, 120).replace('M', 'L')}`} fill="none" stroke="var(--ph-b)" strokeWidth={2.2} />
            <line x1={s.x(1)} y1={s.y(0)} x2={s.x(1)} y2={s.y(1.08)} stroke="var(--m-copper)" strokeWidth={1.6} />
            <text x={s.x(1) - 5} y={s.y(1.02)} fontSize="12" textAnchor="end" fill="var(--m-copper)">도선 속</text>
            <text x={s.x(1) + 6} y={s.y(1.02)} fontSize="12" fill="var(--text)">바깥</text>
            <line x1={s.x(x)} y1={s.y(0)} x2={s.x(x)} y2={s.y(weighted(x))} stroke="var(--text)" strokeWidth={1.6} />
            <circle cx={s.x(x)} cy={s.y(weighted(x))} r={4.5} fill="var(--ph-b)" />
          </svg>
          <Slider label="모으는 거리 r/a" min={0.4} max={4} step={0.1} value={x} onChange={setX} format={(v) => v.toFixed(1)} />
          <p className="fig-note">
            여기까지 1 m마다 <strong>{total.toFixed(3)} μH</strong>{x > 1 ? <> = 속 {inside.toFixed(3)} + 밖 {(Number(total.toFixed(3)) - Number(inside.toFixed(3))).toFixed(3)}</> : null}.
            {x < 1 ? ` 이 자리의 자속은 전류의 ${Math.round(100 * linked(x))}%와만 얽힌다.` : ' 이 자리부터 바깥의 자속은 전류 전부와 얽힌다.'}
          </p>
        </div>
      )}
    </FigFrame>
  );
}

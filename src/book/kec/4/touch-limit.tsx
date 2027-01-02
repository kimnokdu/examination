import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { limit, type Supply } from './touch.math';

const PLACES = [{ value: false, label: '일반' }, { value: true, label: '작업장 등' }] as const;
/** 막대가 서는 시간 [s]. 경계 0.5초와 300초를 꼭 거친다 */
const TIMES = [0.1, 0.2, 0.5, 0.6, 1, 5, 10, 60, 100, 300, 301, 600, 1000];
const [X0, X1, Y0, Y1] = [34, 346, 22, 196];
const x = (t: number) => X0 + ((Math.log10(t) + 1) / 4) * (X1 - X0);
/** 세로는 로그 눈금: 20 V ~ 900 V */
const y = (v: number) => Y1 - (Math.log(v / 20) / Math.log(45)) * (Y1 - Y0);
const path = (supply: Supply, workshop: boolean) => {
  const v = (t: number) => y(limit(supply, t, workshop));
  return `M${x(0.1)} ${v(0.1)}H${x(0.5)}V${v(1)}H${x(300)}V${v(1000)}H${x(1000)}`;
};

/** 접촉전압의 허용값은 지속시간이 길수록 작아지고, 짧은 시간에는 교류가 직류보다, 긴 시간에는 직류가 교류보다 크다 */
export default function TouchLimit() {
  const [workshop, setWorkshop] = useState(false);
  const [i, setI] = useState(4);
  const t = TIMES[i];
  const ac = limit('ac', t, workshop);
  const dc = limit('dc', t, workshop);
  return (
    <FigFrame title="지속시간과 최대 허용 접촉전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 238" role="img" aria-label="지속시간에 따른 교류와 직류의 최대 허용 접촉전압 계단 그래프">
            {[25, 60, 150, 670].map((v) => (
              <g key={v}>
                <path d={`M${X0} ${y(v)}H${X1}`} stroke="var(--line)" strokeWidth={0.8} />
                <text x={X0 - 5} y={y(v) + 4} fontSize="11" textAnchor="end" fill="var(--muted)">{v}</text>
              </g>
            ))}
            <path d={`M${X0} ${Y0}V${Y1}H${X1}`} fill="none" stroke="var(--muted)" strokeWidth={1.2} />
            {[0.1, 0.5, 10, 300, 1000].map((v) => (
              <g key={v}>
                <path d={`M${x(v)} ${Y1}V${Y1 + 4}`} stroke="var(--muted)" />
                <text x={x(v)} y={Y1 + 16} fontSize="11" textAnchor="middle" fill="var(--muted)">{v}</text>
              </g>
            ))}
            <text x={X0} y={Y0 - 9} fontSize="11" fill="var(--muted)">접촉전압 [V]</text>
            <text x={X1} y={Y1 + 32} fontSize="11" textAnchor="end" fill="var(--muted)">지속시간 [s]</text>
            <path d={path('ac', workshop)} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            <path d={path('dc', workshop)} fill="none" stroke="var(--ph-a)" strokeWidth={2.4} strokeDasharray="7 4" />
            <path d={`M${x(t)} ${Y0}V${Y1}`} stroke="var(--text)" strokeWidth={1} strokeDasharray="3 3" />
            <circle cx={x(t)} cy={y(ac)} r={4.5} fill="var(--accent)" />
            <circle cx={x(t)} cy={y(dc)} r={4.5} fill="var(--ph-a)" />
          </svg>
          <div className="fig-body">
            <p className="legend-row">
              <span><i style={{ background: 'var(--accent)' }} />교류 <output>{ac} V</output></span>
              <span><i className="dash" style={{ background: 'var(--ph-a)' }} />직류 <output>{dc} V</output></span>
            </p>
            <Slider label="지속시간" min={0} max={TIMES.length - 1} step={1} value={i} onChange={setI} format={(k) => `${TIMES[k]} s`} />
            <Seg label="장소" options={PLACES} value={workshop} onChange={setWorkshop} />
            <p className="fig-note" style={{ minHeight: '4.8em' }}>
              {workshop
                ? '작업장과 이와 유사한 장소는 교류 25 V(실효값), 직류 60 V를 초과하지 않는다.'
                : t <= 0.5 ? '순시조건(0.5초 이하)이다.' : t <= 300 ? '일시적 조건(0.5초 초과 300초 이하)이다.' : '영구적 조건(300초 초과)이다.'}
              {' '}두 축은 로그 눈금이다.
            </p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

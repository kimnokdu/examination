import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { speedAt, torqueAt } from './series-motor.math';

const s = makeScale({ x0: 34, x1: 346, y0: 26, y1: 212 }, [0, 2.6], [0, 3]);

/** 같은 부하를 걸면 직류보다 교류에서 느리다. 가벼울수록 빨라지는 것은 둘이 같다 */
export default function SeriesCurve() {
  const [T, setT] = useState(1);
  const [dc, ac] = [speedAt(T, false), speedAt(T, true)];
  return (
    <FigFrame title="직류와 교류로 돌리기">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><i className="dash" style={{ background: 'var(--ph-a)' }} />직류 100 V<output>속도 {dc.toFixed(2)}</output></span><span><i style={{ background: 'var(--accent)' }} />교류 100 V<output>속도 {ac.toFixed(2)}</output></span><span><i className="dash" style={{ background: 'var(--muted)' }} />부하가 거는 토크(가로선)</span></p>
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="직류와 교류로 돌릴 때의 속도와 토크 곡선">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5, 2, 2.5]} yTicks={[0, 1, 2, 3]} xLabel="속도(교류 정격 = 1)" yLabel="토크(정격 = 1)" />
            <path d={s.path((n) => torqueAt(n, false))} fill="none" stroke="var(--ph-a)" strokeWidth={2.2} strokeDasharray="6 4" />
            <path d={s.path((n) => torqueAt(n, true))} fill="none" stroke="var(--accent)" strokeWidth={2.4} />
            <line x1={s.box.x0} x2={s.box.x1} y1={s.y(T)} y2={s.y(T)} stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" />
            {([[ac, 'var(--accent)'], [dc, 'var(--ph-a)']] as const).map(([n, c]) => <circle key={c} cx={s.x(n)} cy={s.y(T)} r={5} fill={c} stroke="var(--surface)" strokeWidth={1.5} />)}
          </svg>
          <Slider label="부하 토크" min={0.4} max={2.5} step={0.1} value={T} onChange={setT} format={(v) => `${v.toFixed(1)}배`} />
          <p className="fig-note">벡터도의 전동기(보상권선 없음)를 셈한 것이다. 자속은 전류에 비례한다고 보았다. 부하선과 만나는 점이 그 부하에서 도는 속도다.</p>
        </div>
      )}
    </FigFrame>
  );
}

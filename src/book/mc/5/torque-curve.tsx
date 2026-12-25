import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { htmlSub } from '../../../visuals/common/sub';
import { FigFrame } from '../../FigFrame';
import { slipAtMax, torquePercent } from './torque.math';

const s = makeScale({ x0: 40, x1: 344, y0: 28, y1: 190 }, [1.05, 0], [-6, 110]);

/** 2차 저항을 키우면 곡선의 꼭대기가 높이는 그대로 기동 쪽으로 옮겨 간다 */
export default function TorqueCurve() {
  const [k, setK] = useState(2);
  const [v, setV] = useState(100);
  const sm = slipAtMax(k);
  const top = (v / 100) ** 2 * 100;
  const start = torquePercent(1, k, v / 100);
  return (
    <FigFrame title="2차 저항과 토크 곡선">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="슬립에 따른 토크 곡선. 점선은 2차 저항 1배, 전압 100%의 곡선이다">
            <Axes s={s} xTicks={[1, 0.8, 0.6, 0.4, 0.2, 0]} yTicks={[0, 25, 50, 75, 100]} xLabel="슬립 s (왼쪽 끝이 기동)" yLabel="토크" />
            <path d={s.path((x) => torquePercent(x, 1), 1, 0)} fill="none" stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="5 4" />
            <path d={s.path((x) => torquePercent(x, k, v / 100), 1, 0)} fill="none" stroke="var(--force)" strokeWidth={2.6} />
            <path d={`M${s.x(1)} ${s.y(top)}H${s.x(0)}`} stroke="var(--force)" strokeWidth={1} strokeDasharray="2 4" />
            {sm <= 1 && (
              <>
                <path d={`M${s.x(sm)} ${s.y(top)}V${s.y(0)}`} stroke="var(--force)" strokeWidth={1.2} strokeDasharray="4 3" />
                <circle cx={s.x(sm)} cy={s.y(top)} r={5} fill="var(--force)" />
              </>
            )}
            <circle cx={s.x(1)} cy={s.y(start)} r={5} fill="var(--bg)" stroke="var(--force)" strokeWidth={2.4} />
          </svg>
          <div className="fig-body">
            <p className="legend-row"><span><i style={{ background: 'var(--muted)' }} />점선: 원래(1배, 100%)</span><span><i style={{ background: 'var(--force)' }} />지금</span></p>
            <p className="fig-note" style={{ minHeight: 0 }} aria-live="polite">{htmlSub(`최대 토크 ${top.toFixed(0)}, 그때의 슬립 s_m = ${sm.toFixed(2)}${sm > 1 ? ' (1을 넘어 꼭대기가 그림 밖)' : ''}. 빈 점인 기동토크는 ${start.toFixed(0)}.`)}</p>
            <Slider label="2차 저항" min={1} max={8} step={0.5} value={k} onChange={setK} format={(x) => `${x}배`} />
            <Slider label="전압" min={80} max={100} step={5} value={v} onChange={setV} format={(x) => `${x}%`} />
            <p className="fig-note">토크는 원래의 최대 토크를 100으로 본 값이다. 원래의 s<sub>m</sub> 은 0.2이고 2차 전압 E<sub>2</sub> 는 전원 전압에 비례한다고 보았다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

import { useMemo, useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { accelerate, YDSIM } from './start-brake.math';

const speed = makeScale({ x0: 34, x1: 348, y0: 20, y1: 90 }, [0, YDSIM.period], [0, 100]);
const amps = makeScale({ x0: 34, x1: 348, y0: 136, y1: 230 }, [0, YDSIM.period], [0, 105]);
const DIRECT = accelerate(0);
const line = (s: typeof speed, values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${s.x(i * YDSIM.dt).toFixed(1)} ${s.y(v).toFixed(1)}`).join('');

/** Y 에서 Δ 로 너무 일찍 바꾸면 전류가 다시 크게 튀는 것을 알게 된다 */
export default function YdStart() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(YDSIM.period, host);
  useTime(clock);
  const [change, setChange] = useState(6);
  const run = useMemo(() => accelerate(change), [change]);
  const t = clock.phase * YDSIM.period;
  const now = run[Math.min(run.length - 1, Math.round(t / YDSIM.dt))];
  const jump = run[Math.round(change / YDSIM.dt)];
  return (
    <FigFrame title="Y-Δ 로 기동하는 동안" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 262" role="img" aria-label="시간에 따른 회전속도와 선전류. 점선은 Δ 로 바로 기동할 때">
            <Axes s={speed} yTicks={[0, 50, 100]} yLabel="속도(동기속도의 %)" />
            <Axes s={amps} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 33, 100]} yLabel="선전류(직입 기동전류의 %)" xLabel="시간(초)" />
            <path d={line(speed, DIRECT.map((p) => 100 * p.n))} fill="none" stroke="var(--muted)" strokeWidth={1.3} strokeDasharray="5 4" />
            <path d={line(amps, DIRECT.map((p) => 100 * p.I))} fill="none" stroke="var(--muted)" strokeWidth={1.3} strokeDasharray="5 4" />
            <path d={line(speed, run.map((p) => 100 * p.n))} fill="none" stroke="var(--text)" strokeWidth={2.2} />
            <path d={line(amps, run.map((p) => 100 * p.I))} fill="none" stroke="var(--flow)" strokeWidth={2.2} />
            <path d={`M${amps.x(change)} 20V90M${amps.x(change)} 136V230`} stroke="var(--text)" strokeWidth={1} strokeDasharray="2 4" />
            <path d={`M${amps.x(t)} 20V90M${amps.x(t)} 136V230`} stroke="var(--text)" strokeWidth={1} />
            <circle cx={speed.x(t)} cy={speed.y(100 * now.n)} r={4} fill="var(--text)" />
            <circle cx={amps.x(t)} cy={amps.y(100 * now.I)} r={4} fill="var(--flow)" />
          </svg>
          <p className="legend-row"><span><i style={{ background: 'var(--muted)' }} />점선: 직입</span><span><i style={{ background: 'var(--flow)' }} />Y-Δ 전류</span><span><i style={{ background: 'var(--text)' }} />Y-Δ 속도</span></p>
          <p className="fig-note" aria-live="off">{`지금 ${now.star ? 'Y 결선' : 'Δ 결선'}. 속도 ${Math.round(100 * now.n)}%, 선전류 ${Math.round(100 * now.I)}%.`}</p>
          <TimeBar clock={clock} format={(q) => `${(q * YDSIM.period).toFixed(1)}초`} />
          <Slider label="바꾸는 때" min={1} max={8} step={0.5} value={change} onChange={setChange} format={(v) => `${v}초`} />
          <p className="fig-note">{`바꾼 순간의 전류는 ${Math.round(100 * jump.I)}%다. 전동기와 부하는 셈의 모형이고, 바꾸는 순간의 과도전류는 뺐다.`}</p>
        </div>
      )}
    </FigFrame>
  );
}

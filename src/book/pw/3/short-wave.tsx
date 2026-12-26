import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import type { Clock } from '../../../motion/clock';
import { Slider } from '../../../visuals/common/Slider';
import { makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { firstPeak, shortWave } from './short-circuit.math';

const TURNS = 3;
const END = TURNS * 2 * Math.PI;
const s = makeScale({ x0: 14, x1: 350, y0: 10, y1: 200 }, [0, END], [-2.1, 2.1]);

function Picture({ clock, on, ratio }: { clock: Clock; on: number; ratio: number }) {
  useTime(clock);
  const now = clock.phase * END;
  const at = shortWave(now, on, ratio);
  return (
    <svg className="viz-svg" viewBox="0 0 360 208" role="img" aria-label="단락한 뒤의 전압, 전류와 전류 속의 직류분">
      <line x1={s.x(0)} y1={s.y(0)} x2={s.x(END)} y2={s.y(0)} stroke="var(--line)" />
      <line x1={s.x(0)} y1={s.y(-2.1)} x2={s.x(0)} y2={s.y(2.1)} stroke="var(--line)" />
      {[1, -1].map((v) => <line key={v} x1={s.x(0)} y1={s.y(v)} x2={s.x(END)} y2={s.y(v)} stroke="var(--line)" strokeDasharray="2 4" />)}
      <path d={s.path((wt) => shortWave(wt, on, ratio).v)} fill="none" stroke="var(--text)" strokeWidth={1.2} strokeDasharray="6 4" />
      <path d={s.path((wt) => shortWave(wt, on, ratio).dc)} fill="none" stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="2 3" />
      <path d={s.path((wt) => shortWave(wt, on, ratio).i)} fill="none" stroke="var(--flow)" strokeWidth={2.4} />
      <line x1={s.x(now)} y1={s.y(-2.1)} x2={s.x(now)} y2={s.y(2.1)} stroke="var(--muted)" />
      <circle cx={s.x(now)} cy={s.y(at.i)} r={4} fill="var(--flow)" />
      <circle cx={s.x(now)} cy={s.y(at.v)} r={3} fill="var(--text)" />
      <text x={s.x(END) - 2} y={s.y(2.1) + 10} fontSize="12" textAnchor="end" fill="var(--muted)">시간</text>
    </svg>
  );
}

/** 단락전류는 전압보다 거의 90° 늦고, 단락한 순간이 직류분의 크기를 정한다 */
export default function ShortWave() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  const [on, setOn] = useState(0);
  const [ratio, setRatio] = useState(10);
  const lag = shortWave(0, on, ratio).lag;
  return (
    <FigFrame title="단락 순간부터의 전류" host={host}>
      {() => (
        <>
          <Picture clock={clock} on={on} ratio={ratio} />
          <div className="fig-body">
            <p className="legend-row">
              <span><i className="dash" style={{ background: 'var(--text)' }} />전압</span>
              <span><i style={{ background: 'var(--flow)' }} />전류</span>
              <span><i className="dash" style={{ background: 'var(--muted)' }} />직류분</span>
            </p>
            <TimeBar clock={clock} format={(q) => `${(q * TURNS).toFixed(1)}주기`} />
            <Slider label="단락 순간의 전압 위상" min={0} max={180} step={5} value={on} onChange={setOn} format={(v) => `${v}°`} />
            <Slider label="X/R" min={1} max={30} step={1} value={ratio} onChange={setRatio} />
            <p className="fig-note">전류는 전압보다 <strong>{Math.round(lag)}°</strong> 늦다. 처음의 가장 큰 값은 교류분 최댓값의 <strong>{firstPeak(on, ratio).toFixed(2)}배</strong>다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

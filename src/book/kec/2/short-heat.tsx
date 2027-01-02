import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { GRAPH_TOP, heat, K_PVC, limitTime, shownRatio, shownTime, trace } from './overcurrent.math';

const SIZES = [10, 16, 25].map((v) => ({ value: v, label: `${v} mm²` }));
const s = makeScale({ x0: 34, x1: 344, y0: 28, y1: 178 }, [0, 5], [0, GRAPH_TOP]);

function Graph({ clock, size, current, off }: { clock: Clock; size: number; current: number; off: number }) {
  const t = (useTime(clock) / clock.period) % 1 * 5;
  const line = trace(t, off, size, current);
  return (
    <svg className="viz-svg" viewBox="0 0 360 214" role="img" aria-label="시간에 따라 쌓이는 I²t 와 전선이 견디는 한계">
      <Axes s={s} xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 1, 2]} />
      <path d={`M${s.x(0)} ${s.y(1)}H${s.x(5)}`} stroke="var(--accent)" strokeWidth={2} strokeDasharray="6 4" />
      <path d={`M${s.x(off)} ${s.y(0)}V${s.y(GRAPH_TOP)}`} stroke="var(--muted)" strokeWidth={1.4} />
      <path d={`M${s.x(0)} ${s.y(0)}L${s.x(line.rise)} ${s.y(line.level)}${!line.out && t > off ? `H${s.x(t)}` : ''}`} fill="none" stroke="var(--bad)" strokeWidth={3} />
      {!line.out && <circle cx={s.x(t)} cy={s.y(heat(t, off, size, current))} r={5} fill="var(--bad)" stroke="var(--surface)" strokeWidth={1.5} />}
      {line.out && <text x={344} y={12} fontSize="12" textAnchor="end" fill="var(--bad)">2배를 넘어 그림 밖</text>}
      <text x={4} y={12} fontSize="12" fill="var(--text)">쌓인 열(한계의 몇 배)</text>
      <text x={344} y={210} fontSize="12" textAnchor="end" fill="var(--text)">시간 [s]</text>
    </svg>
  );
}

/** 단락전류의 열 I²t 가 시간에 비례해 쌓이고, 한계 (kS)² 에 닿기 전에 끊어야 함을 보인다 */
export default function ShortHeat() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(5, host);
  const [size, setSize] = useState(10);
  const [current, setCurrent] = useState(800);
  const [off, setOff] = useState(1.5);
  const limit = limitTime(size, current);
  const end = heat(off, off, size, current);
  const safe = off <= limit;
  return (
    <FigFrame title="단락 때 쌓이는 열" host={host}>
      {() => (
        <div className="fig-body">
          <Seg label="단면적" options={SIZES} value={size} onChange={setSize} />
          <Graph clock={clock} size={size} current={current} off={off} />
          <TimeBar clock={clock} format={(q) => `${(q * 5).toFixed(1)} s`} label="시간" />
          <p className="fig-note" style={{ minHeight: '9em' }}>
            <b style={{ color: 'var(--bad)' }}>굵은 선</b>은 쌓인 I²t, <b style={{ color: 'var(--accent)' }}>점선</b>은 한계 (kS)², 세로선은 끊는 때다.<br />
            한계에 이르는 시간 <b>{shownTime(limit).toFixed(2)} s</b>{limit > 5 ? '(5초를 넘어 이 식의 범위 밖)' : ''}<br />
            {off.toFixed(1)} s에 끊으면 한계의 {shownRatio(end) < 0.01 ? '0.01배 미만' : `${shownRatio(end).toFixed(2)}배`}: <b style={{ color: safe ? 'var(--ok)' : 'var(--bad)' }}>{safe ? '지킨다' : '넘는다'}</b>
          </p>
          <Slider label="단락전류" min={500} max={3000} step={100} value={current} onChange={setCurrent} format={(v) => `${v} A`} />
          <Slider label="끊는 시간" min={0.1} max={5} step={0.1} value={off} onChange={(v) => setOff(Math.round(v * 10) / 10)} format={(v) => `${v.toFixed(1)} s`} />
          <p className="fig-note">구리, PVC 70 ℃ 절연(k = {K_PVC}). 전류가 일정하고 열이 빠져나가지 않는다고 본 식이다. 시간은 실제 빠르기이고, 한계 시간은 소수 셋째 자리에서 버려 적었다.</p>
        </div>
      )}
    </FigFrame>
  );
}

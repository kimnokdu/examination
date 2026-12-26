import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { DAYS, DURATION, durationFlow, HYDROGRAPH, NAMED } from './flow.math';

const TOP = makeScale({ x0: 34, x1: 350, y0: 18, y1: 118 }, [0, DAYS], [0, 140]);
const LOW = makeScale({ x0: 34, x1: 350, y0: 18, y1: 118 }, [0, DAYS], [0, 140]);
const WATER = 'var(--pole-s)';
const series = (s: typeof TOP, v: readonly number[]) => v.map((q, i) => `${i ? 'L' : 'M'}${s.x(i + 0.5).toFixed(1)} ${s.y(q).toFixed(1)}`).join(' ');
const YEAR = series(TOP, HYDROGRAPH);
const SORTED = series(LOW, DURATION);
const MONTHS: Record<number, string> = { 0: '6월', 92: '9월', 183: '12월', 273: '3월' };

/** 날짜 순의 유량도를 큰 것부터 다시 늘어놓으면 유황곡선이 된다 */
export default function FlowDuration() {
  const [n, setN] = useState(185);
  const q = durationFlow(n);
  const named = NAMED.find((x) => x.days === n);
  // 유량도에서 q 이상인 날을 굵게
  const over = HYDROGRAPH.map((v, i) => (v >= q ? `M${TOP.x(i + 0.5).toFixed(1)} ${TOP.y(0)} V${TOP.y(Math.min(v, 140)).toFixed(1)}` : '')).join(' ');
  return (
    <FigFrame title="유량도와 유황곡선">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label={`유량도: 유량이 ${q.toFixed(1)} 이상인 날이 ${n}일`}>
            <path d={over} stroke={WATER} strokeWidth={0.9} opacity={0.3} fill="none" />
            <Axes s={TOP} yTicks={[0, 50, 100]} yLabel="유량 [m³/s], 날짜 순 (유량도)" />
            <path d={YEAR} fill="none" stroke={WATER} strokeWidth={1.6} />
            <path d={`M34 ${TOP.y(q).toFixed(1)} H350`} stroke="var(--text)" strokeWidth={1.3} strokeDasharray="5 4" fill="none" />
            {Object.entries(MONTHS).map(([d, name]) => <text key={d} x={TOP.x(Number(d)) + 2} y={132} fontSize="11" fill="var(--muted)">{name}</text>)}
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 150" role="img" aria-label={`유황곡선: ${n}일째 유량 ${q.toFixed(1)}`}>
            <Axes s={LOW} xTicks={[95, 185, 275, 355]} yTicks={[0, 50, 100]} yLabel="큰 것부터 (유황곡선)" xLabel="일수 [일]" />
            <path d={SORTED} fill="none" stroke={WATER} strokeWidth={2.2} />
            <path d={`M34 ${LOW.y(q).toFixed(1)} H${LOW.x(n).toFixed(1)} V${LOW.y(0)}`} stroke="var(--text)" strokeWidth={1.3} strokeDasharray="5 4" fill="none" />
            <circle cx={LOW.x(n)} cy={LOW.y(q)} r={4} fill="var(--text)" />
          </svg>
          <p className="legend-row">
            <span>{named ? named.name : '고른 유량'} <output>{q.toFixed(1)} m³/s</output></span>
            <span>이 값 이상인 날 <output>{n}일</output></span>
          </p>
          <Seg label="이름 있는 유량" options={NAMED.map((x) => ({ value: x.days, label: `${x.name} ${x.days}일` }))} value={n} onChange={setN} />
          <Slider label="일수" min={5} max={365} step={5} value={n} onChange={setN} format={(v) => `${v}일`} />
          <p className="fig-note">보기로 만든 유량이다. 옅게 칠한 날을 모두 모으면 아래 그래프의 왼쪽 {n}일이 된다.</p>
        </div>
      )}
    </FigFrame>
  );
}

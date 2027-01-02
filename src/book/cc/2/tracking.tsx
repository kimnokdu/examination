import { useRef, useState } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { minus } from '../../../visuals/common/geom';
import { FigFrame } from '../../FigFrame';
import { errorAt, inputs, loops, reference, residual } from './tracking.math';

const time = (q: number) => 8 * q;
const box = { x0: 38, x1: 338, y0: 26, y1: 125 };
const ticks = [0, 2, 4, 6, 8];

/** 움직이는 두 곡선 사이의 높이 차만 따로 그리면 남는 오차를 읽을 수 있다. */
export default function Tracking() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  useTime(clock);
  const [n, setN] = useState(1);
  const [m, setM] = useState(1);
  const t = time(clock.phase);
  const r = (x: number) => reference(m, x);
  const e = (x: number) => errorAt(n, m, x);
  const c = (x: number) => r(x) - e(x);
  const end = residual(n, m);
  const top = r(8);
  const bound = m > n ? Math.ceil(e(8)) : 1;
  const a = makeScale(box, [0, 8], [0, top * 1.25]);
  const b = makeScale(box, [0, 8], [-0.25 * bound, 1.1 * bound]);
  return (
    <FigFrame title="목표와 출력 사이에 남는 틈" host={host}>
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="목표 위치와 실제 위치 사이의 차">
            <Axes s={a} xTicks={ticks} yTicks={[0, top / 2, top]} yLabel="위치 (m)" xLabel="시간 (s)" />
            <path d={a.path(c)} fill="none" stroke="var(--accent)" strokeWidth={3} />
            <path d={a.path(r)} fill="none" stroke="var(--text)" strokeWidth={1.8} strokeDasharray="5 4" />
            <line x1={a.x(t)} x2={a.x(t)} y1={a.y(r(t))} y2={a.y(c(t))} stroke="var(--ph-a)" strokeWidth={3} />
            <circle cx={a.x(t)} cy={a.y(c(t))} r={4} fill="var(--accent)" />
          </svg>
          <svg className="viz-svg" viewBox="0 0 360 160" role="img" aria-label="같은 시각의 위치 오차와 유한한 경우의 끝값">
            <Axes s={b} xTicks={ticks} yTicks={[0, bound / 2, bound]} yLabel="오차 (m)" xLabel="시간 (s)" />
            {Number.isFinite(end) && <path d={`M38 ${b.y(end)}H338`} stroke="var(--text)" strokeDasharray="5 4" />}
            <path d={b.path(e)} fill="none" stroke="var(--ph-a)" strokeWidth={2.5} />
            <circle cx={b.x(t)} cy={b.y(e(t))} r={4} fill="var(--ph-a)" />
          </svg>
          <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />출력</span><span><i style={{ background: 'var(--ph-a)' }} />오차</span></p>
          <TimeBar clock={clock} label="시간" format={q => time(q).toFixed(1) + ' s'} />
          <Seg label="형" options={loops.map((_, value) => ({ value, label: value + '형' }))} value={n} onChange={setN} />
          <Seg label="입력" options={inputs.map((label, value) => ({ label, value }))} value={m} onChange={setM} />
          <p className="fig-note">G = {loops[n]}. 현재 오차는 {minus(Number(e(t).toFixed(3)))} m다. 위 점선은 목표다. {Number.isFinite(end) ? '아래 점선은 끝값 ' + end + ' m다.' : '오차가 끝없이 커진다.'} 8초를 10초로 늘렸다.</p>
        </div>
      )}
    </FigFrame>
  );
}

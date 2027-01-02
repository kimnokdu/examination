import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { atVoltage } from './repulsion.math';

const s = makeScale({ x0: 30, x1: 346, y0: 26, y1: 212 }, [0, 1.6], [0, 3]);
/** 견줄 곡선으로 늘 그려 두는 각 */
const BASE = 45;

/** 전압이 일정할 때 브러시를 옮기면 직권 특성의 곡선이 통째로 옮겨 간다 */
export default function RepulsionCurve() {
  const [a, setA] = useState(20);
  const [start, sync] = [atVoltage(a, 0), atVoltage(a, 1)];
  return (
    <FigFrame title="브러시 각과 속도 곡선">
      {() => (
        <div className="fig-body">
          <p className="legend-row"><span><i style={{ background: 'var(--accent)' }} />α = {a}°</span><span><i className="dash" style={{ background: 'var(--muted)' }} />α = {BASE}°(비교)</span><span>기동토크<output>{start.T.toFixed(2)}</output></span><span>동기속도의 역률<output>{sync.pf.toFixed(2)}</output></span></p>
          <svg className="viz-svg" viewBox="0 0 360 246" role="img" aria-label="브러시 각에 따른 속도와 토크 곡선">
            <Axes s={s} xTicks={[0, 0.5, 1, 1.5]} yTicks={[0, 1, 2, 3]} xLabel="속도(동기속도 = 1)" yLabel="토크(견줌값)" />
            <path d={s.path((n) => atVoltage(BASE, n).T)} fill="none" stroke="var(--muted)" strokeWidth={1.8} strokeDasharray="6 4" />
            <path d={s.path((n) => atVoltage(a, n).T)} fill="none" stroke="var(--accent)" strokeWidth={2.6} />
            <circle cx={s.x(0)} cy={s.y(start.T)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
            <circle cx={s.x(1)} cy={s.y(sync.T)} r={4.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />
          </svg>
          <Slider label="브러시 각 α" min={10} max={80} step={2} value={a} onChange={setA} format={(v) => `${v}°`} />
          <p className="fig-note">전원 전압이 일정한 기계를 셈했다. 회전자의 저항과 누설은 무시하고, 고정자의 누설리액턴스는 자화리액턴스의 4분의 1로 크게 잡았다.</p>
        </div>
      )}
    </FigFrame>
  );
}

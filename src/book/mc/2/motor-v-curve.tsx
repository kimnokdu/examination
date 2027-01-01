import { useState } from 'react';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { motorCurrent } from './motor-angle.math';

const s = makeScale({ x0: 32, x1: 338, y0: 28, y1: 202 }, [0.8, 1.8], [0, 1.2]);

/** 부하가 커지면 V곡선의 바닥이 오른쪽 위로 옮겨 간다. */
export default function MotorVCurve() {
  const [p, load] = useState(0.75);
  const [e, excite] = useState(1);
  const m = motorCurrent(p, e);
  return (
    <FigFrame title="계자전류에 따른 전기자 전류">
      {() => <div className="fig-body">
        <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="전기자 전류의 V곡선과 역률 1인 최솟점">
          <Axes s={s} xTicks={[0.8, 1, 1.25, 1.5, 1.8]} yTicks={[0, 0.3, 0.6, 0.9, 1.2]} xLabel="계자전류 I_f" yLabel="전기자 전류 I_a" />
          <path d={s.path(x => motorCurrent(p, x).current)} stroke="var(--flow)" strokeWidth={3} fill="none" />
          <circle cx={s.x(Math.hypot(1, p))} cy={s.y(p)} r={8} stroke="var(--muted)" strokeWidth={2} fill="none" />
          <circle cx={s.x(e)} cy={s.y(m.current)} r={5} fill="var(--flow)" />
        </svg>
        <Slider label="계자전류" min={0.8} max={1.8} step={0.01} value={e} onChange={excite} format={v => v.toFixed(2)} />
        <Slider label="유효전력" min={0.3} max={0.75} step={0.05} value={p} onChange={load} format={v => v.toFixed(2)} />
        <p className="fig-note">● 전기자 전류 {m.current.toFixed(3)}, 역률 {m.pf.toFixed(4)} ({Math.abs(m.lag) < 1e-8 ? '동상' : m.lag > 0 ? '지상' : '진상'}). 빈 원은 역률이 1인 자리다. 전압과 동기리액턴스를 각각 1로 둔 상대값이다. 포화와 손실은 무시했다.</p>
      </div>}
    </FigFrame>
  );
}

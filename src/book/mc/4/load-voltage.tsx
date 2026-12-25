import { useState } from 'react';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { FigFrame } from '../../FigFrame';
import { regulation, terminalVoltage } from './regulation-pf.math';

const [P, Q, RATED] = [2, 3, 220];
const ANGLE = (Math.acos(0.8) * 180) / Math.PI;
const CASES = [
  { value: ANGLE, label: '지상 0.8' },
  { value: 0, label: '역률 1' },
  { value: -ANGLE, label: '진상 0.8' },
];
const s = makeScale({ x0: 44, x1: 340, y0: 24, y1: 168 }, [0, 1], [99, 104]);

/** 부하를 줄이면 2차 전압이 얼마나 오르는가 */
export default function LoadVoltage() {
  const [theta, setTheta] = useState(ANGLE);
  const [m, setM] = useState(1);
  const v = terminalVoltage(P, Q, theta, m);
  const eps = regulation(P, Q, theta);
  return (
    <FigFrame title="부하를 줄일 때의 2차 전압">
      {() => (
        <>
          <svg className="viz-svg" viewBox="0 0 360 200" role="img" aria-label="부하율에 따른 2차 단자전압. 지상, 역률 1, 진상의 세 직선">
            <Axes s={s} xTicks={[0, 0.5, 1]} yTicks={[99, 100, 101, 102, 103, 104]} yLabel="2차 전압 [정격의 %]" xLabel="부하율 m" fmtX={(x) => (x === 0 ? '0(무부하)' : x === 1 ? '1(정격)' : String(x))} />
            <line x1={44} y1={s.y(100)} x2={340} y2={s.y(100)} stroke="var(--muted)" strokeDasharray="4 3" />
            {CASES.map((c) => <path key={c.label} d={s.path((x) => terminalVoltage(P, Q, c.value, x))} fill="none" stroke={c.value === theta ? 'var(--accent)' : 'var(--muted)'} opacity={c.value === theta ? 1 : 0.45} strokeWidth={c.value === theta ? 2.8 : 1.6} />)}
            <circle cx={s.x(m)} cy={s.y(v)} r={5} fill="var(--accent)" />
          </svg>
          <div className="fig-body">
            <Slider label="부하율 m" min={0} max={1} step={0.05} value={m} onChange={setM} format={(x) => x.toFixed(2)} />
            <Seg label="부하의 역률" options={CASES} value={theta} onChange={setTheta} />
            <p className="fig-note" aria-live="polite">2차 전압 <strong>{((RATED * v) / 100).toFixed(1)} V</strong>. 이 역률에서 전압변동률은 {eps.toFixed(1).replace('-', '−')}%다. 옅은 선은 다른 두 역률이다.</p>
          </div>
        </>
      )}
    </FigFrame>
  );
}

import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Slider } from '../../../visuals/common/Slider';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { speed, torque, type Kind } from './motor.math';

type Graph = 'speed' | 'torque' | 'both';
const KINDS: { value: Kind; label: string; text: string }[] = [
  { value: 'shunt', label: '분권', text: '자속이 일정하다. 속도는 조금만 떨어지고 토크는 전류에 비례한다.' },
  { value: 'series', label: '직권', text: '부하전류가 곧 계자전류다. 토크는 전류의 제곱에 비례하고 속도는 크게 바뀐다.' },
  { value: 'cumulative', label: '가동복권', text: '직권계자가 분권계자를 돕는다. 분권과 직권의 사이다.' },
  { value: 'differential', label: '차동복권', text: '직권계자가 분권계자를 깎는다. 이 셈에서는 부하가 늘면 속도가 오히려 오른다.' },
];
const BOX = { x0: 34, x1: 346, y0: 26, y1: 204 };
const SCALES = { speed: makeScale(BOX, [0, 2.5], [0, 2.5]), torque: makeScale(BOX, [0, 2.5], [0, 4]), both: makeScale(BOX, [0, 3.2], [0, 2.5]) };
/** 그림에서 전류는 2배까지, 속도-토크에서는 토크 2.5배까지 그린다 */
const points = (kind: Kind, graph: Graph) => Array.from({ length: 201 }, (_, k) => k / 100)
  .map((i): [number, number] => (graph === 'speed' ? [i, speed(kind, i)] : graph === 'torque' ? [i, torque(kind, i)] : [torque(kind, i), speed(kind, i)]))
  .filter(([x, y]) => (graph === 'torque' || y <= 2.5) && (graph !== 'both' || x <= 2.5) && Number.isFinite(y));
/** 곡선의 끝에 붙이는 이름이 겹치지 않게 위아래로 비키는 픽셀 */
const nudge = (kind: Kind, graph: Graph) => (graph !== 'both' ? 0 : kind === 'cumulative' ? -6 : kind === 'series' ? 7 : 0);

/** 계자를 잇는 방법에 따라 자속이 부하전류를 따라 달라지고, 그것이 속도와 토크의 모양을 정한다 */
export default function MotorCurves() {
  const [kind, setKind] = useState<Kind>('shunt');
  const [graph, setGraph] = useState<Graph>('speed');
  const [i, setI] = useState(1);
  const S = SCALES[graph];
  const [n, t] = [speed(kind, i), torque(kind, i)];
  const [px, py] = graph === 'speed' ? [i, n] : graph === 'torque' ? [i, t] : [t, n];
  const inside = graph === 'torque' || (py <= 2.5 && (graph !== 'both' || px <= 2.5));
  return (
    <FigFrame title="직류전동기의 특성곡선">
      {() => (
        <div className="fig-body">
          <Seg label="전동기" options={KINDS.map(({ value, label }) => ({ value, label }))} value={kind} onChange={setKind} />
          <Seg label="그래프" options={[{ value: 'speed', label: '속도 특성' }, { value: 'torque', label: '토크 특성' }, { value: 'both', label: '속도와 토크' }]} value={graph} onChange={setGraph} />
          <svg className="viz-svg" viewBox="0 0 360 240" role="img" aria-label="분권, 직권, 가동복권, 차동복권 전동기의 특성곡선">
            <Axes s={S} xTicks={graph === 'both' ? [0, 1, 2] : [0, 0.5, 1, 1.5, 2]} yTicks={graph === 'torque' ? [0, 1, 2, 3, 4] : [0, 1, 2]} xLabel={graph === 'both' ? '토크 T (정격 = 1)' : '전기자 전류 (정격 = 1)'} yLabel={graph === 'torque' ? '토크 T (정격 = 1)' : '속도 N (정격 = 1)'} />
            {KINDS.map((k) => {
              const pts = points(k.value, graph);
              const [ex, ey] = pts[pts.length - 1];
              const on = k.value === kind;
              return (
                <g key={k.value}>
                  <path d={pts.map(([x, y], j) => `${j ? 'L' : 'M'}${S.x(x).toFixed(1)} ${S.y(y).toFixed(1)}`).join('')} fill="none" stroke={on ? 'var(--accent)' : 'var(--muted)'} strokeWidth={on ? 2.8 : 1.3} opacity={on ? 1 : 0.6} />
                  <text x={S.x(ex) + 9} y={S.y(ey) + 4 + nudge(k.value, graph)} fontSize={12} fill={on ? 'var(--accent)' : 'var(--muted)'}>{k.label}</text>
                </g>
              );
            })}
            {inside && <circle cx={S.x(px)} cy={S.y(py)} r={5.5} fill="var(--accent)" stroke="var(--surface)" strokeWidth={1.5} />}
          </svg>
          <Slider label="전기자 전류" min={0.2} max={2} step={0.1} value={i} onChange={setI} format={(v) => `${v.toFixed(1)}배`} />
          <p className="fig-note">속도 {n.toFixed(2)}배, 토크 {t.toFixed(2)}배다. {inside ? '' : '점은 그림 밖에 있다. '}{KINDS.find((k) => k.value === kind)!.text}</p>
        </div>
      )}
    </FigFrame>
  );
}

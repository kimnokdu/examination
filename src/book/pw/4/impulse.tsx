import { useState } from 'react';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { impulse, impulseTimes } from './surge.math';

const T = impulseTimes();
const BOX = { x0: 40, x1: 342, y0: 22, y1: 188 };
const front = makeScale(BOX, [-0.6, 4], [0, 1.2]);
const whole = makeScale(BOX, [-3, 100], [0, 1.2]);
/** 30 %와 90 % 점을 잇는 직선 */
const slope = (t: number) => (t - T.origin) / T.front;

/** 파두장은 앞이 오르는 빠르기를, 파미장은 반으로 줄기까지의 긴 시간을 잰다 */
export default function Impulse() {
  const [part, setPart] = useState<'front' | 'tail'>('front');
  const s = part === 'front' ? front : whole;
  const dim = (a: number, b: number, v: number) => (
    <path d={`M${s.x(a)} ${s.y(v)}H${s.x(b)}M${s.x(a)} ${s.y(v) - 5}V${s.y(v) + 5}M${s.x(b)} ${s.y(v) - 5}V${s.y(v) + 5}`} fill="none" stroke="var(--text)" strokeWidth={1.4} />
  );
  return (
    <FigFrame title="표준충격파형 1.2/50 μs">
      {() => (
        <div className="fig-body">
          <svg className="viz-svg" viewBox="0 0 360 226" role="img" aria-label="빠르게 올랐다가 천천히 줄어드는 충격전압의 파형과 파두장, 파미장">
            <Axes s={s} xTicks={part === 'front' ? [0, 1, 2, 3, 4] : [0, 25, 50, 75, 100]} yTicks={[0, 0.5, 1]} xLabel="시간 [μs]" yLabel="전압 (파고값 = 1)" />
            <path d={s.path(impulse, part === 'front' ? -0.6 : -3, part === 'front' ? 4 : 100, 900)} fill="none" stroke="var(--text)" strokeWidth={2.6} />
            {part === 'front' ? (
              <>
                <line x1={s.x(T.origin)} y1={s.y(0)} x2={s.x(T.origin + T.front)} y2={s.y(1)} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="6 4" />
                <line x1={s.x(T.origin)} y1={s.y(1)} x2={s.box.x1} y2={s.y(1)} stroke="var(--line)" strokeWidth={1} />
                {[[T.t30, 0.3, '30 %'], [T.t90, 0.9, '90 %']].map(([t, v, name]) => (
                  <g key={name}>
                    <circle cx={s.x(t as number)} cy={s.y(v as number)} r={4} fill="var(--text)" />
                    <text x={s.x(t as number) + 10} y={s.y(v as number) + (v === 0.3 ? 4 : 16)} fontSize="12" fill="var(--text)">{name as string}</text>
                  </g>
                ))}
                {dim(T.origin, T.origin + T.front, 1.1)}
                <line x1={s.x(T.origin + T.front)} y1={s.y(1)} x2={s.x(T.origin + T.front)} y2={s.y(1.1)} stroke="var(--line)" />
                <text x={s.x(T.origin + T.front) + 8} y={s.y(1.1) + 4} fontSize="13" fill="var(--text)">{`파두장 ${T.front.toFixed(1)} μs`}</text>
                <text x={s.x(1.7)} y={s.y(0.55)} fontSize="12" fill="var(--muted)">두 점을 잇는 직선</text>
              </>
            ) : (
              <>
                <line x1={s.box.x0} y1={s.y(0.5)} x2={s.x(T.origin + T.tail)} y2={s.y(0.5)} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="6 4" />
                <line x1={s.x(T.origin + T.tail)} y1={s.y(0.5)} x2={s.x(T.origin + T.tail)} y2={s.y(0)} stroke="var(--muted)" strokeWidth={1.4} strokeDasharray="6 4" />
                <circle cx={s.x(T.origin + T.tail)} cy={s.y(0.5)} r={4} fill="var(--text)" />
                {dim(T.origin, T.origin + T.tail, 0.2)}
                <text x={s.x(25)} y={s.y(0.2) - 8} fontSize="13" textAnchor="middle" fill="var(--text)">{`파미장 ${T.tail.toFixed(0)} μs`}</text>
                <text x={s.x(T.origin + T.tail) + 8} y={s.y(0.5) - 6} fontSize="12" fill="var(--text)">파고값의 50 %</text>
              </>
            )}
          </svg>
          <Seg label="볼 곳" options={[{ value: 'front', label: '앞부분 (파두)' }, { value: 'tail', label: '전체 (파미)' }] as const} value={part} onChange={setPart} />
          <p className="fig-note">{part === 'front' ? '직선이 0과 파고값에 닿는 두 때의 간격이 파두장이다. 곡선이 실제로 꼭대기에 닿는 때는 이보다 늦다.' : '앞부분은 거의 수직으로 보인다. 파미장은 직선이 0인 때(규약 원점)부터 반으로 줄 때까지다.'}</p>
        </div>
      )}
    </FigFrame>
  );
}

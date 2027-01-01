import { useRef, useState } from 'react';
import type { Clock } from '../../../motion/clock';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { Seg } from '../../../visuals/common/Seg';
import { Axes, makeScale } from '../../../visuals/common/plot';
import { FigFrame } from '../../FigFrame';
import { connect, response } from './generator-output.math';

const s = makeScale({ x0: 42, x1: 342, y0: 34, y1: 192 }, [0, 9], [78, 122]);
function Chart({ clock, sign, auto }: { clock: Clock; sign: number; auto: boolean }) {
  useTime(clock);
  const t = clock.phase * 9;
  const point = (u: number) => response(u, sign, auto);
  const { e, v } = point(t);
  return <>
    <svg className="viz-svg" viewBox="0 0 360 230" role="img" aria-label="부하 연결 전후의 단자전압과 내부 기전력 변화">
      <Axes s={s} xTicks={[0, 1, 3, 5, 7, 9]} yTicks={[80, 90, 100, 110, 120]} yLabel="전압 [%]" xLabel="시간 [시정수의 배수]" />
      <path d={`M${s.x(connect)} 34 V192`} stroke="var(--muted)" strokeDasharray="3 4" />
      <path d={`M42 ${s.y(100)} H${s.x(connect)} V${s.y(100 * point(connect).v)}`} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
      {(['v', 'e'] as const).map((key) => {
        const color = key === 'e' ? 'var(--text)' : 'var(--accent)';
        return <g key={key}>
          <path d={s.path((u) => 100 * point(u)[key], key === 'e' ? 0 : connect, 9, 270)} stroke={color} strokeWidth={key === 'e' ? 1.5 : 2.5} strokeDasharray={key === 'e' ? '5 3' : undefined} fill="none" />
          <circle cx={s.x(t)} cy={s.y(100 * point(t)[key])} r={key === 'e' ? 3 : 5} fill={color} />
        </g>;
      })}
    </svg>
    <p className="legend-row"><span style={{ color: 'var(--accent)' }}>실선 V {(100 * v).toFixed(1)}%</span><span>점선 E {(100 * e).toFixed(1)}%</span></p>
  </>;
}

/** 지상 부하에서 기전력을 높이고 진상 부하에서는 낮춰 단자전압을 되돌린다. */
export default function GeneratorAvr() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(9, host);
  const [sign, setSign] = useState(1);
  const [mode, setMode] = useState(1);
  return <FigFrame title="부하를 이은 뒤의 전압 조정" host={host}>
    {() => <div className="fig-body">
      <Chart clock={clock} sign={sign} auto={mode === 1} />
      <TimeBar clock={clock} label="시간" format={(u) => (9 * u).toFixed(1) + ' 배'} />
      <Seg label="역률" value={sign} onChange={setSign} options={[{ value: 1, label: '지상 0.8' }, { value: -1, label: '진상 0.8' }]} />
      <Seg label="여자" value={mode} onChange={setMode} options={[{ value: 0, label: '여자 고정' }, { value: 1, label: '자동 조정' }]} />
      <p className="fig-note">세로 점선에서 부하를 잇는다. 무부하 전압이 100%다. 전류 크기와 역률을 고정하고 기전력이 목표에 서서히 가까워지게 한 모형이다. 실제 시간과 다르다.</p>
    </div>}
  </FigFrame>;
}

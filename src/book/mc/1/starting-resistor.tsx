import { useRef } from 'react';
import { TimeBar } from '../../../motion/TimeBar';
import { useClock, useTime } from '../../../motion/useClock';
import { FigFrame } from '../../FigFrame';
import { starting } from './drive-control.math';
import { BENCH } from './motor.math';

/** 속도가 오를수록 작은 저항으로도 같은 기동전류를 유지한다. */
export default function StartingResistor() {
  const host = useRef<HTMLElement>(null);
  const clock = useClock(10, host);
  const q = useTime(clock) / 10;
  const p = starting(q);
  const rows = [
    ['역기전력', p.E, BENCH.V, 'V', 'text'],
    ['기동저항', p.extra, 5, 'Ω', 'accent'],
    ['같은 속도에서 저항을 빼면', p.direct, 440, 'A', 'flow'],
    ['저항으로 제한한 전류', p.current, 440, 'A', 'flow'],
  ] as const;
  return <FigFrame title="기동저항을 조금씩 빼는 동안" host={host}>
    {() => <div className="fig-body">
      <svg className="viz-svg" viewBox="0 0 360 224" role="img" aria-label="역기전력과 기동저항, 저항 유무에 따른 전류 비교">
        {rows.map(([name, value, max, unit, color], i) => {
          const y = i * 55;
          return <g key={name} fill={`var(--${color})`} fontSize={14}>
            <text x={16} y={y+19}>{name}</text>
            <text x={344} y={y+19} textAnchor="end">{+value.toFixed(2)} {unit}</text>
            <rect x={16} y={y+28} width={328} height={15} fill="var(--line)" />
            <rect x={16} y={y+28} width={328 * value / max} height={15} />
          </g>;
        })}
      </svg>
      <TimeBar clock={clock} label="회전수" format={u => `${Math.round(starting(u).N)} rpm`} />
      <p className="fig-note">가속 구간을 10초로 늘여 반복한다. 맨 위 막대는 전원 전압 220 V에서 가득 찬다. 아래 두 막대는 같은 눈금이다. 저항을 뺀 직후의 짧은 전류 변화는 생략했다.</p>
    </div>}
  </FigFrame>;
}
